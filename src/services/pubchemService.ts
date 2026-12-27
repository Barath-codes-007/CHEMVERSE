import type { CompoundRecord } from '../engine/types';
import { getCachedPubChem, setCachedPubChem } from './experimentDb';

export interface PubChemLookupResult {
  ok: boolean;
  cached: boolean;
  error?: string;
  record?: CompoundRecord;
}

/**
 * Queries PubChem PUG REST API by compound name, with IndexedDB caching & timeout.
 * Falls back transparently when offline or rate-limited.
 */
export async function lookupPubChemCompound(query: string): Promise<PubChemLookupResult> {
  const clean = query.trim();
  if (!clean) return { ok: false, cached: false, error: 'Enter a compound name to query PubChem.' };

  const cacheKey = `name:${clean.toLowerCase()}`;
  const cached = await getCachedPubChem<CompoundRecord>(cacheKey);
  if (cached) {
    return { ok: true, cached: true, record: cached };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const encoded = encodeURIComponent(clean);
    const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encoded}/property/Title,MolecularFormula,MolecularWeight,CanonicalSMILES,InChI/JSON`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return {
        ok: false,
        cached: false,
        error: res.status === 404 ? `No PubChem record found for "${clean}".` : `PubChem returned HTTP ${res.status}.`,
      };
    }
    const json = await res.json();
    const prop = json?.PropertyTable?.Properties?.[0];
    if (!prop) {
      return { ok: false, cached: false, error: 'PubChem response contained no compound properties.' };
    }

    const record: CompoundRecord = {
      id: `pubchem-${prop.CID}`,
      name: prop.Title ?? clean,
      formula: prop.MolecularFormula ?? 'Unknown',
      molarMass: Number(prop.MolecularWeight ?? 0),
      domain: 'organic',
      classLabel: 'PubChem Entry',
      smiles: prop.CanonicalSMILES ?? '',
      pubchemCid: prop.CID,
      stateSTP: 'unknown',
      hazardLevel: 'low',
      hazardNote: 'Verify GHS safety data on PubChem before handling any physical substance.',
      source: 'pubchem_live',
      description: `Retrieved live from PubChem PUG REST (CID ${prop.CID}).${prop.InChI ? ` InChI available.` : ''}`,
    };

    await setCachedPubChem(cacheKey, record);
    return { ok: true, cached: false, record };
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'AbortError'
        ? 'PubChem request timed out (offline or blocked).'
        : 'Unable to reach PubChem PUG REST — operating in verified local offline mode.';
    return { ok: false, cached: false, error: msg };
  } finally {
    clearTimeout(timeout);
  }
}
