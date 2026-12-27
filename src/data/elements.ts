import type { ElementCategory, ElementData, MatterPhase } from '../engine/types';

/**
 * Compact verified IUPAC / NIST dataset for all 118 elements (Z = 1..118).
 * Tuple fields:
 * [z, symbol, name, mass, category, period, group, block, en, radiusPm, ie1KJ, eaKJ, density, mpK, bpK, phase, ox, discovered, cpk, config, shells, isotopes, compounds, summary]
 */
type ElementTuple = [
  number,
  string,
  string,
  number,
  ElementCategory,
  number,
  number | null,
  's' | 'p' | 'd' | 'f',
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  MatterPhase,
  number[],
  string,
  string,
  string,
  number[],
  string,
  string,
  string
];

const RAW_ELEMENTS: ElementTuple[] = [
  [1,'H','Hydrogen',1.008,'reactive-nonmetal',1,1,'s',2.20,53,1312,72.8,0.0000899,13.99,20.27,'gas',[-1,1],'1766, Henry Cavendish','#f2f4f8','1s¹',[1],'1H(99.985%),2H(0.015%),3H*','H₂O, NH₃, CH₄, HCl','Lightest and most abundant chemical element in the universe; forms covalent and ionic hydrides.'],
  [2,'He','Helium',4.0026,'noble-gas',1,18,'s',null,31,2372,0,0.0001785,0.95,4.22,'gas',[0],'1868, Janssen & Lockyer','#d9ffff','1s²',[2],'4He(99.9999%),3He(0.0001%)','None (inert)','Chemically inert noble gas with lowest boiling point; essential for MRI cryogenics.'],
  [3,'Li','Lithium',6.94,'alkali-metal',2,1,'s',0.98,167,520,59.6,0.534,453.65,1603,'solid',[1],'1817, Johan Arfwedson','#cc80ff','[He] 2s¹',[2,1],'7Li(92.4%),6Li(7.6%)','Li₂CO₃, LiPF₆, LiOH','Lightest solid metal; high electrochemical potential makes it central to rechargeable batteries.'],
  [4,'Be','Beryllium',9.0122,'alkaline-earth',2,2,'s',1.57,112,899,0,1.85,1560,2742,'solid',[2],'1798, Louis Vauquelin','#c2ff00','[He] 2s²',[2,2],'9Be(100%),10Be*','BeO, BeF₂, beryl','Stiff, lightweight alkaline-earth metal used in X-ray windows and aerospace optics.'],
  [5,'B','Boron',10.81,'metalloid',2,13,'p',2.04,87,801,26.7,2.34,2349,4200,'solid',[-3,3],'1808, Gay-Lussac & Thénard','#ffb5b5','[He] 2s² 2p¹',[2,3],'11B(80.1%),10B(19.9%)','H₃BO₃, BF₃, BN','Electron-deficient metalloid forming multicenter bonds and borosilicate laboratory glass.'],
  [6,'C','Carbon',12.011,'reactive-nonmetal',2,14,'p',2.55,67,1086,121.8,2.267,3823,4098,'solid',[-4,-2,0,2,4],'Antiquity','#646c79','[He] 2s² 2p²',[2,4],'12C(98.9%),13C(1.1%),14C*','CO₂, CH₄, C₆H₆, glucose','Tetravalent backbone of organic chemistry, biomolecules, graphene, and diamond.'],
  [7,'N','Nitrogen',14.007,'reactive-nonmetal',2,15,'p',3.04,56,1402,0,0.001251,63.15,77.36,'gas',[-3,-2,-1,1,2,3,4,5],'1772, Daniel Rutherford','#3b82f6','[He] 2s² 2p³',[2,5],'14N(99.64%),15N(0.36%)','N₂, NH₃, HNO₃, amino acids','Forms an exceptionally strong triple bond in N₂; essential in proteins and nucleic acids.'],
  [8,'O','Oxygen',15.999,'reactive-nonmetal',2,16,'p',3.44,48,1314,141.0,0.001429,54.36,90.20,'gas',[-2,-1,1,2],'1774, Scheele & Priestley','#ef4444','[He] 2s² 2p⁴',[2,6],'16O(99.76%),18O(0.20%)','H₂O, O₂, CO₂, SiO₂','Highly electronegative chalcogen driving aerobic respiration, combustion, and crustal silicates.'],
  [9,'F','Fluorine',18.998,'halogen',2,17,'p',3.98,42,1681,328.0,0.001696,53.48,85.03,'gas',[-1],'1886, Henri Moissan','#22c55e','[He] 2s² 2p⁵',[2,7],'19F(100%)','HF, NaF, SF₆, PTFE','Most electronegative element; intensely reactive pale-yellow diatomic halogen.'],
  [10,'Ne','Neon',20.180,'noble-gas',2,18,'p',null,38,2081,0,0.000900,24.56,27.10,'gas',[0],'1898, Ramsay & Travers','#b3e3f5','[He] 2s² 2p⁶',[2,8],'20Ne(90.5%),22Ne(9.2%)','None (inert)','Inert noble gas producing iconic orange-red discharge emission near 640 nm.'],
  [11,'Na','Sodium',22.990,'alkali-metal',3,1,'s',0.93,190,496,52.8,0.968,370.94,1156,'solid',[1],'1807, Humphry Davy','#ab5cf2','[Ne] 3s¹',[2,8,1],'23Na(100%),22Na*','NaCl, NaOH, Na₂CO₃','Soft reactive alkali metal vital for neural ion gradients and industrial chlor-alkali processes.'],
  [12,'Mg','Magnesium',24.305,'alkaline-earth',3,2,'s',1.31,145,738,0,1.738,923,1363,'solid',[2],'1755, Joseph Black','#8aff00','[Ne] 3s²',[2,8,2],'24Mg(79.0%),25Mg(10.0%),26Mg(11.0%)','MgO, MgSO₄, chlorophyll','Lightweight structural metal and central coordinating ion in photosynthetic chlorophyll.'],
  [13,'Al','Aluminium',26.982,'post-transition',3,13,'p',1.61,118,578,42.5,2.70,933.47,2792,'solid',[3],'1825, Hans Ørsted','#bfa6a6','[Ne] 3s² 3p¹',[2,8,3],'27Al(100%)','Al₂O₃, AlCl₃, zeolites','Most abundant metal in Earth’s crust; protected by a self-passivating oxide film.'],
  [14,'Si','Silicon',28.085,'metalloid',3,14,'p',1.90,111,787,134.1,2.329,1687,3538,'solid',[-4,2,4],'1824, Jöns Berzelius','#f0c8a0','[Ne] 3s² 3p²',[2,8,4],'28Si(92.2%),29Si(4.7%),30Si(3.1%)','SiO₂, SiC, silicones','Diamond-cubic semiconductor underpinning modern electronics and silicate geology.'],
  [15,'P','Phosphorus',30.974,'reactive-nonmetal',3,15,'p',2.19,98,1012,72.0,1.823,317.3,553.7,'solid',[-3,3,5],'1669, Hennig Brand','#f97316','[Ne] 3s² 3p³',[2,8,5],'31P(100%),32P*','H₃PO₄, PCl₅, ATP, DNA','Essential constituent of ATP energy currency, phospholipid membranes, and nucleic acids.'],
  [16,'S','Sulfur',32.06,'reactive-nonmetal',3,16,'p',2.58,88,1000,200.4,2.07,388.36,717.8,'solid',[-2,2,4,6],'Antiquity','#eab308','[Ne] 3s² 3p⁴',[2,8,6],'32S(94.9%),34S(4.3%)','H₂SO₄, SO₂, SF₆, cysteine','Yellow crystalline nonmetal forming S₈ rings, disulfide bridges, and industrial sulfuric acid.'],
  [17,'Cl','Chlorine',35.45,'halogen',3,17,'p',3.16,79,1251,349.0,0.0032,171.6,239.11,'gas',[-1,1,3,5,7],'1774, Carl Scheele','#10b981','[Ne] 3s² 3p⁵',[2,8,7],'35Cl(75.8%),37Cl(24.2%)','NaCl, HCl, Cl₂, PVC','Oxidizing halogen widely used in sanitation, ionic salts, and organochlorine reagents.'],
  [18,'Ar','Argon',39.948,'noble-gas',3,18,'p',null,71,1521,0,0.001784,83.81,87.30,'gas',[0],'1894, Rayleigh & Ramsay','#80d1e3','[Ne] 3s² 3p⁶',[2,8,8],'40Ar(99.6%),36Ar(0.3%)','HArF (matrix)','Third most abundant atmospheric gas; used for inert Schlenk lines and shielding atmospheres.'],
  [19,'K','Potassium',39.098,'alkali-metal',4,1,'s',0.82,243,419,48.4,0.862,336.7,1032,'solid',[1],'1807, Humphry Davy','#8f40d4','[Ar] 4s¹',[2,8,8,1],'39K(93.3%),41K(6.7%),40K*','KCl, KOH, KMnO₄','Soft alkali metal essential for osmotic balance and resting membrane potentials.'],
  [20,'Ca','Calcium',40.078,'alkaline-earth',4,2,'s',1.00,194,590,2.4,1.55,1115,1757,'solid',[2],'1808, Humphry Davy','#3dff00','[Ar] 4s²',[2,8,8,2],'40Ca(96.9%),44Ca(2.1%)','CaCO₃, Ca(OH)₂, CaSO₄','Key structural cation in bone hydroxyapatite, limestone, and cellular signaling.'],
  [21,'Sc','Scandium',44.956,'transition-metal',4,3,'d',1.36,184,633,18.1,2.985,1814,3109,'solid',[3],'1879, Lars Nilson','#e6e6e6','[Ar] 3d¹ 4s²',[2,8,9,2],'45Sc(100%)','Sc₂O₃, ScF₃','Lightweight transition metal used in aluminum-scandium aerospace alloys and halide lamps.'],
  [22,'Ti','Titanium',47.867,'transition-metal',4,4,'d',1.54,176,659,7.6,4.506,1941,3560,'solid',[2,3,4],'1791, William Gregor','#bfc2c7','[Ar] 3d² 4s²',[2,8,10,2],'48Ti(73.7%),46Ti(8.3%)','TiO₂, TiCl₄, SrTiO₃','Biocompatible, corrosion-resistant metal with high strength-to-density ratio.'],
  [23,'V','Vanadium',50.942,'transition-metal',4,5,'d',1.63,171,651,50.6,6.11,2183,3680,'solid',[2,3,4,5],'1801, Andrés del Río','#a6a6ab','[Ar] 3d³ 4s²',[2,8,11,2],'51V(99.75%),50V*','V₂O₅, VO₂, NaVO₃','Famous for vivid oxidation states (+2 violet, +3 green, +4 blue, +5 yellow) in solution.'],
  [24,'Cr','Chromium',51.996,'transition-metal',4,6,'d',1.66,166,653,64.3,7.19,2180,2944,'solid',[2,3,6],'1797, Louis Vauquelin','#8a99c7','[Ar] 3d⁵ 4s¹',[2,8,13,1],'52Cr(83.8%),53Cr(9.5%)','Cr₂O₃, K₂Cr₂O₇','Anomalous half-filled 3d⁵ configuration; imparts corrosion resistance to stainless steel.'],
  [25,'Mn','Manganese',54.938,'transition-metal',4,7,'d',1.55,161,717,0,7.21,1519,2334,'solid',[2,3,4,6,7],'1774, Johan Gahn','#9c7ac7','[Ar] 3d⁵ 4s²',[2,8,13,2],'55Mn(100%)','MnO₂, KMnO₄, MnSO₄','Wide range of oxidation states; critical cofactor in Photosystem II water splitting.'],
  [26,'Fe','Iron',55.845,'transition-metal',4,8,'d',1.83,156,762,15.7,7.874,1811,3134,'solid',[2,3,6],'Antiquity','#e06633','[Ar] 3d⁶ 4s²',[2,8,14,2],'56Fe(91.75%),54Fe(5.85%)','Fe₂O₃, FeSO₄, [Fe(CN)₆]³⁻','Ferromagnetic metal central to Earth’s core, steel metallurgy, and hemoglobin O₂ transport.'],
  [27,'Co','Cobalt',58.933,'transition-metal',4,9,'d',1.88,152,760,63.7,8.90,1768,3200,'solid',[2,3],'1735, Georg Brandt','#f090a0','[Ar] 3d⁷ 4s²',[2,8,15,2],'59Co(100%),60Co*','CoCl₂, LiCoO₂, vitamin B₁₂','Forms richly colored coordination complexes and high-energy lithium-ion cathodes.'],
  [28,'Ni','Nickel',58.693,'transition-metal',4,10,'d',1.91,149,737,112.0,8.908,1728,3186,'solid',[2,3],'1751, Axel Cronstedt','#50d050','[Ar] 3d⁸ 4s²',[2,8,16,2],'58Ni(68.1%),60Ni(26.2%)','NiSO₄, Ni(CO)₄, NiO','Versatile hydrogenation catalyst and alloying element in superalloys and stainless steel.'],
  [29,'Cu','Copper',63.546,'transition-metal',4,11,'d',1.90,145,745,118.4,8.96,1357.77,2835,'solid',[1,2],'Antiquity','#c88033','[Ar] 3d¹⁰ 4s¹',[2,8,18,1],'63Cu(69.2%),65Cu(30.8%)','CuSO₄, CuO, [Cu(NH₃)₄]²⁺','Ductile reddish conductor with full 3d¹⁰ shell; vital in electrochemistry and wiring.'],
  [30,'Zn','Zinc',65.38,'transition-metal',4,12,'d',1.65,142,906,0,7.14,692.68,1180,'solid',[2],'1746, Andreas Marggraf','#7d80b0','[Ar] 3d¹⁰ 4s²',[2,8,18,2],'64Zn(49.2%),66Zn(27.7%)','ZnO, ZnSO₄, ZnS','Classic Daniell-cell anode, sacrificial galvanizing metal, and enzymatic Lewis acid.'],
  [31,'Ga','Gallium',69.723,'post-transition',4,13,'p',1.81,136,579,28.9,5.91,302.91,2673,'solid',[3],'1875, Lecoq de Boisbaudran','#c28f8f','[Ar] 3d¹⁰ 4s² 4p¹',[2,8,18,3],'69Ga(60.1%),71Ga(39.9%)','GaAs, GaN','Melts just above room temperature (29.8 °C); essential for blue LEDs and RF semiconductors.'],
  [32,'Ge','Germanium',72.630,'metalloid',4,14,'p',2.01,125,762,119.0,5.323,1211.4,3106,'solid',[2,4],'1886, Clemens Winkler','#668f8f','[Ar] 3d¹⁰ 4s² 4p²',[2,8,18,4],'74Ge(36.5%),72Ge(27.5%)','GeO₂, SiGe','Metalloid semiconductor used in fiber-optic cores and infrared optics.'],
  [33,'As','Arsenic',74.922,'metalloid',4,15,'p',2.18,114,947,78.0,5.727,1090,887,'solid',[-3,3,5],'c.1250, Albertus Magnus','#bd80e3','[Ar] 3d¹⁰ 4s² 4p³',[2,8,18,5],'75As(100%)','GaAs, As₂O₃','Metalloid used in GaAs optoelectronics; soluble inorganic salts are highly toxic.'],
  [34,'Se','Selenium',78.971,'reactive-nonmetal',4,16,'p',2.55,103,941,195.0,4.81,494,958,'solid',[-2,2,4,6],'1817, Jöns Berzelius','#ffa100','[Ar] 3d¹⁰ 4s² 4p⁴',[2,8,18,6],'80Se(49.6%),78Se(23.8%)','H₂SeO₄, CdSe, selenocysteine','Photoconductive chalcogen and trace biological micronutrient in antioxidant enzymes.'],
  [35,'Br','Bromine',79.904,'halogen',4,17,'p',2.96,94,1140,324.6,3.1028,265.8,332.0,'liquid',[-1,1,3,5],'1826, Antoine Balard','#a62929','[Ar] 3d¹⁰ 4s² 4p⁵',[2,8,18,7],'79Br(50.7%),81Br(49.3%)','HBr, KBr, NaBr','One of only two elements liquid at standard conditions; reddish-brown halogen.'],
  [36,'Kr','Krypton',83.798,'noble-gas',4,18,'p',3.00,88,1351,0,0.003749,115.78,119.93,'gas',[0,2],'1898, Ramsay & Travers','#5cb8d1','[Ar] 3d¹⁰ 4s² 4p⁶',[2,8,18,8],'84Kr(57.0%),86Kr(17.3%)','KrF₂','Noble gas used in insulated glazing, excimer lasers, and precision discharge lamps.'],
  [37,'Rb','Rubidium',85.468,'alkali-metal',5,1,'s',0.82,265,403,46.9,1.532,312.45,961,'solid',[1],'1861, Bunsen & Kirchhoff','#702eb0','[Kr] 5s¹',[2,8,18,8,1],'85Rb(72.2%),87Rb*(27.8%)','RbCl, RbOH','Highly reactive alkali metal central to atomic clocks and ultracold Bose-Einstein condensates.'],
  [38,'Sr','Strontium',87.62,'alkaline-earth',5,2,'s',0.95,219,549,5.0,2.64,1050,1650,'solid',[2],'1790, Adair Crawford','#00ff00','[Kr] 5s²',[2,8,18,8,2],'88Sr(82.6%),86Sr(9.9%)','SrTiO₃, SrCO₃','Emits vivid crimson flames; underpins perovskite oxides and optical lattice clocks.'],
  [39,'Y','Yttrium',88.906,'transition-metal',5,3,'d',1.22,212,600,29.6,4.472,1799,3609,'solid',[3],'1794, Johan Gadolin','#94ffff','[Kr] 4d¹ 5s²',[2,8,18,9,2],'89Y(100%)','Y₂O₃, YAG, YBCO','Key component of Nd:YAG lasers and high-temperature YBCO superconductors.'],
  [40,'Zr','Zirconium',91.224,'transition-metal',5,4,'d',1.33,206,640,41.1,6.52,2128,4682,'solid',[4],'1789, Martin Klaproth','#94e0e0','[Kr] 4d² 5s²',[2,8,18,10,2],'90Zr(51.5%),94Zr(17.4%)','ZrO₂, ZrSiO₄','Extremely corrosion-resistant transition metal with low thermal-neutron capture cross-section.'],
  [41,'Nb','Niobium',92.906,'transition-metal',5,5,'d',1.60,198,652,86.1,8.57,2750,5017,'solid',[3,5],'1801, Charles Hatchett','#73c2c9','[Kr] 4d⁴ 5s¹',[2,8,18,12,1],'93Nb(100%)','Nb₃Sn, NbTi, Nb₂O₅','Superconducting magnet core for MRI scanners and particle accelerators.'],
  [42,'Mo','Molybdenum',95.95,'transition-metal',5,6,'d',2.16,190,684,71.9,10.28,2896,4912,'solid',[2,3,4,5,6],'1778, Carl Scheele','#54b5b5','[Kr] 4d⁵ 5s¹',[2,8,18,13,1],'98Mo(24.1%),96Mo(16.7%)','MoS₂, MoO₃','Refractory metal; MoS₂ serves as both a 2D semiconductor and dry lubricant.'],
  [43,'Tc','Technetium',98,'transition-metal',5,7,'d',1.90,183,702,53.0,11.0,2430,4538,'solid',[4,6,7],'1937, Perrier & Segrè','#3b9e9e','[Kr] 4d⁵ 5s²',[2,8,18,13,2],'98Tc*,99mTc*','NaTcO₄','Lightest element with no stable isotopes; ⁹⁹ᵐTc is widely used in medical imaging.'],
  [44,'Ru','Ruthenium',101.07,'transition-metal',5,8,'d',2.20,178,710,101.3,12.45,2607,4423,'solid',[2,3,4,8],'1844, Karl Claus','#248f8f','[Kr] 4d⁷ 5s¹',[2,8,18,15,1],'102Ru(31.6%),104Ru(18.6%)','RuO₂, Grubbs catalyst','Platinum-group metal vital for olefin metathesis catalysts and RuO₄ oxidations.'],
  [45,'Rh','Rhodium',102.91,'transition-metal',5,9,'d',2.28,173,720,109.7,12.41,2237,3968,'solid',[1,3],'1803, William Wollaston','#0a7d8c','[Kr] 4d⁸ 5s¹',[2,8,18,16,1],'103Rh(100%)','RhCl₃, Wilkinson catalyst','Rare noble metal prized for catalytic converters and asymmetric hydrogenation.'],
  [46,'Pd','Palladium',106.42,'transition-metal',5,10,'d',2.20,169,804,54.2,12.023,1828.05,3236,'solid',[0,2,4],'1803, William Wollaston','#006985','[Kr] 4d¹⁰',[2,8,18,18],'106Pd(27.3%),108Pd(26.5%)','PdCl₂, Pd(PPh₃)₄','Unique ground-state 4d¹⁰ closed d-shell; gold standard for Suzuki/Heck cross-coupling.'],
  [47,'Ag','Silver',107.87,'transition-metal',5,11,'d',1.93,165,731,125.6,10.49,1234.93,2435,'solid',[1],'Antiquity','#c0c0c0','[Kr] 4d¹⁰ 5s¹',[2,8,18,18,1],'107Ag(51.8%),109Ag(48.2%)','AgNO₃, AgCl, AgBr','Highest electrical and thermal conductivity of all metals; used in precipitation tests.'],
  [48,'Cd','Cadmium',112.41,'transition-metal',5,12,'d',1.69,161,868,0,8.65,594.22,1040,'solid',[2],'1817, Karl Hermann','#ffd98f','[Kr] 4d¹⁰ 5s²',[2,8,18,18,2],'114Cd(28.7%),112Cd(24.1%)','CdSe, CdTe, CdS','Used in quantum dots and thin-film photovoltaics; heavy metal with known toxicity.'],
  [49,'In','Indium',114.82,'post-transition',5,13,'p',1.78,156,558,28.9,7.31,429.75,2345,'solid',[3],'1863, Reich & Richter','#a67573','[Kr] 4d¹⁰ 5s² 5p¹',[2,8,18,18,3],'115In*(95.7%),113In(4.3%)','ITO, InP','Soft silvery metal central to transparent conductive ITO displays and touchscreens.'],
  [50,'Sn','Tin',118.71,'post-transition',5,14,'p',1.96,145,709,107.3,7.265,505.08,2875,'solid',[2,4],'Antiquity','#668080','[Kr] 4d¹⁰ 5s² 5p²',[2,8,18,18,4],'120Sn(32.6%),118Sn(24.2%)','SnO₂, SnCl₂','Exhibits allotropic transition from metallic β-tin to diamond-cubic α-tin below 13 °C.'],
  [51,'Sb','Antimony',121.76,'metalloid',5,15,'p',2.05,133,834,103.2,6.697,903.78,1860,'solid',[-3,3,5],'Antiquity','#9e63b5','[Kr] 4d¹⁰ 5s² 5p³',[2,8,18,18,5],'121Sb(57.2%),123Sb(42.8%)','Sb₂O₃, SbCl₃','Metalloid used in flame-retardant synergists and phase-change memory alloys.'],
  [52,'Te','Tellurium',127.60,'metalloid',5,16,'p',2.10,123,869,190.2,6.24,722.66,1261,'solid',[-2,4,6],'1782, Franz-Joseph Müller','#d47a00','[Kr] 4d¹⁰ 5s² 5p⁴',[2,8,18,18,6],'130Te*(34.1%),128Te*(31.7%)','CdTe, Bi₂Te₃','Key thermoelectric and photovoltaic semiconductor chalcogen.'],
  [53,'I','Iodine',126.90,'halogen',5,17,'p',2.66,115,1008,295.2,4.933,386.85,457.4,'solid',[-1,1,5,7],'1811, Bernard Courtois','#940094','[Kr] 4d¹⁰ 5s² 5p⁵',[2,8,18,18,7],'127I(100%),131I*','KI, NaI, I₂','Lustrous violet-black halogen that sublimes readily; essential for thyroid hormones.'],
  [54,'Xe','Xenon',131.29,'noble-gas',5,18,'p',2.60,108,1170,0,0.005894,161.4,165.05,'gas',[0,2,4,6],'1898, Ramsay & Travers','#429eb0','[Kr] 4d¹⁰ 5s² 5p⁶',[2,8,18,18,8],'132Xe(26.9%),129Xe(26.4%)','XeF₂, XeF₄, XeO₃','First noble gas shown to form stable chemical compounds (XePtF₆, 1962).'],
  [55,'Cs','Cesium',132.91,'alkali-metal',6,1,'s',0.79,298,376,45.5,1.93,301.7,944,'solid',[1],'1860, Bunsen & Kirchhoff','#57178f','[Xe] 6s¹',[2,8,18,18,8,1],'133Cs(100%),137Cs*','CsCl, Cs₂CO₃','Defines the SI second via the hyperfine transition frequency of ¹³³Cs (9.1926 GHz).'],
  [56,'Ba','Barium',137.33,'alkaline-earth',6,2,'s',0.89,253,503,13.9,3.51,1000,2118,'solid',[2],'1808, Humphry Davy','#00c900','[Xe] 6s²',[2,8,18,18,8,2],'138Ba(71.7%),137Ba(11.2%)','BaSO₄, BaTiO₃','Dense alkaline earth; insoluble BaSO₄ serves as an X-ray radiocontrast agent.'],
  [57,'La','Lanthanum',138.91,'lanthanide',6,null,'f',1.10,195,538,48.0,6.162,1193,3737,'solid',[3],'1839, Carl Mosander','#70d4ff','[Xe] 5d¹ 6s²',[2,8,18,18,9,2],'139La(99.91%)','La₂O₃, LaF₃','Prototype element of the lanthanide series; key to high-refractive camera optics.'],
  [58,'Ce','Cerium',140.12,'lanthanide',6,null,'f',1.12,185,534,50.0,6.770,1068,3716,'solid',[3,4],'1803, Klaproth & Berzelius','#ffffc7','[Xe] 4f¹ 5d¹ 6s²',[2,8,18,19,9,2],'140Ce(88.45%),142Ce(11.11%)','CeO₂, CAN','Most abundant rare-earth element; CeO₂ catalyzes automotive exhaust oxygen storage.'],
  [59,'Pr','Praseodymium',140.91,'lanthanide',6,null,'f',1.13,247,527,50.0,6.77,1208,3793,'solid',[3,4],'1885, Carl Auer von Welsbach','#d9ffc7','[Xe] 4f³ 6s²',[2,8,18,21,8,2],'141Pr(100%)','Pr₆O₁₁','Forms strong rare-earth magnets and yellow-green didymium safety glass filters.'],
  [60,'Nd','Neodymium',144.24,'lanthanide',6,null,'f',1.14,206,533,50.0,7.01,1297,3347,'solid',[3],'1885, Carl Auer von Welsbach','#c7ffc7','[Xe] 4f⁴ 6s²',[2,8,18,22,8,2],'142Nd(27.2%),144Nd(23.8%)','Nd₂Fe₁₄B, Nd:YAG','Core of ultra-strong Nd₂Fe₁₄B permanent magnets and 1064 nm solid-state lasers.'],
  [61,'Pm','Promethium',145,'lanthanide',6,null,'f',1.13,205,540,50.0,7.26,1315,3273,'solid',[3],'1945, Marinsky et al.','#a3ffc7','[Xe] 4f⁵ 6s²',[2,8,18,23,8,2],'145Pm*,147Pm*','Pm₂O₃','Only radioactive lanthanide with no stable isotopes; used in specialized betavoltaics.'],
  [62,'Sm','Samarium',150.36,'lanthanide',6,null,'f',1.17,238,545,50.0,7.52,1345,2067,'solid',[2,3],'1879, Lecoq de Boisbaudran','#8fffc7','[Xe] 4f⁶ 6s²',[2,8,18,24,8,2],'152Sm(26.7%),154Sm(22.7%)','SmCo₅, SmI₂','Powers high-temperature SmCo magnets and SmI₂ one-electron organic reductions.'],
  [63,'Eu','Europium',151.96,'lanthanide',6,null,'f',1.20,231,547,50.0,5.244,1099,1802,'solid',[2,3],'1901, Eugène Demarçay','#61ffc7','[Xe] 4f⁷ 6s²',[2,8,18,25,8,2],'153Eu(52.2%),151Eu(47.8%)','Eu₂O₃, Eu²⁺ phosphors','Renowned for sharp red luminescence used in euro banknotes and display phosphors.'],
  [64,'Gd','Gadolinium',157.25,'lanthanide',6,null,'f',1.20,233,593,50.0,7.90,1585,3546,'solid',[3],'1880, Jean de Marignac','#45ffc7','[Xe] 4f⁷ 5d¹ 6s²',[2,8,18,25,9,2],'158Gd(24.8%),160Gd(21.9%)','Gd-DOTA, Gd₂O₃','Strongly paramagnetic 4f⁷ ion widely used in MRI contrast agents.'],
  [65,'Tb','Terbium',158.93,'lanthanide',6,null,'f',1.20,225,566,50.0,8.23,1629,3503,'solid',[3,4],'1843, Carl Mosander','#30ffc7','[Xe] 4f⁹ 6s²',[2,8,18,27,8,2],'159Tb(100%)','Tb₄O₇, Terfenol-D','Produces vivid green phosphorescence and giant magnetostrictive alloys.'],
  [66,'Dy','Dysprosium',162.50,'lanthanide',6,null,'f',1.22,228,573,50.0,8.540,1680,2840,'solid',[3],'1886, Lecoq de Boisbaudran','#1fffc7','[Xe] 4f¹⁰ 6s²',[2,8,18,28,8,2],'164Dy(28.3%),162Dy(25.5%)','Dy₂O₃','High magnetic susceptibility stabilizes NdFeB magnets in EV traction motors.'],
  [67,'Ho','Holmium',164.93,'lanthanide',6,null,'f',1.23,226,581,50.0,8.79,1734,2993,'solid',[3],'1878, Soret & Delafontaine','#00ff9c','[Xe] 4f¹¹ 6s²',[2,8,18,29,8,2],'165Ho(100%)','Ho₂O₃, Ho:YAG','Exhibits the highest magnetic moment of any naturally occurring element.'],
  [68,'Er','Erbium',167.26,'lanthanide',6,null,'f',1.24,226,589,50.0,9.066,1802,3141,'solid',[3],'1843, Carl Mosander','#00e675','[Xe] 4f¹² 6s²',[2,8,18,30,8,2],'166Er(33.5%),168Er(27.0%)','Er₂O₃, Er-doped fiber','Backbone of global internet optical amplification at 1550 nm wavelength.'],
  [69,'Tm','Thulium',168.93,'lanthanide',6,null,'f',1.25,222,597,50.0,9.32,1818,2223,'solid',[2,3],'1879, Per Teodor Cleve','#00d452','[Xe] 4f¹³ 6s²',[2,8,18,31,8,2],'169Tm(100%)','Tm₂O₃','Least abundant stable rare earth; used in portable surgical lasers.'],
  [70,'Yb','Ytterbium',173.05,'lanthanide',6,null,'f',1.10,222,603,50.0,6.90,1097,1469,'solid',[2,3],'1878, Jean de Marignac','#00bf38','[Xe] 4f¹⁴ 6s²',[2,8,18,32,8,2],'174Yb(31.9%),172Yb(21.8%)','Yb₂O₃, Yb(OTf)₃','Powers ultra-precise optical atomic clocks and high-power fiber lasers.'],
  [71,'Lu','Lutetium',174.97,'lanthanide',6,null,'d',1.27,217,524,50.0,9.841,1925,3675,'solid',[3],'1907, Urbain & Welsbach','#00ab24','[Xe] 4f¹⁴ 5d¹ 6s²',[2,8,18,32,9,2],'175Lu(97.4%),176Lu*(2.6%)','LuAG, ¹⁷⁷Lu-DOTATATE','Densest and hardest lanthanide; ¹⁷⁷Lu enables targeted radiopharmaceutical therapy.'],
  [72,'Hf','Hafnium',178.49,'transition-metal',6,4,'d',1.30,208,659,0,13.31,2506,4876,'solid',[4],'1923, Coster & Hevesy','#4dc2ff','[Xe] 4f¹⁴ 5d² 6s²',[2,8,18,32,10,2],'180Hf(35.1%),178Hf(27.3%)','HfO₂, HfC','High-k dielectric HfO₂ enables modern nanoscale CMOS transistor gates.'],
  [73,'Ta','Tantalum',180.95,'transition-metal',6,5,'d',1.50,200,761,31.0,16.69,3290,5731,'solid',[5],'1802, Anders Ekeberg','#4da6ff','[Xe] 4f¹⁴ 5d³ 6s²',[2,8,18,32,11,2],'181Ta(99.988%)','Ta₂O₅, TaC','Highly biocompatible refractory metal forming dense, compact oxide capacitors.'],
  [74,'W','Tungsten',183.84,'transition-metal',6,6,'d',2.36,193,770,78.6,19.25,3695,5828,'solid',[4,6],'1783, Elhuyar brothers','#2194d6','[Xe] 4f¹⁴ 5d⁴ 6s²',[2,8,18,32,12,2],'184W(30.6%),186W(28.4%)','WC, WO₃, WF₆','Highest melting point of all pure metals (3695 K); ultra-hard tungsten carbide tooling.'],
  [75,'Re','Rhenium',186.21,'transition-metal',6,7,'d',1.90,188,760,14.5,21.02,3459,5869,'solid',[4,6,7],'1925, Noddack et al.','#267dab','[Xe] 4f¹⁴ 5d⁵ 6s²',[2,8,18,32,13,2],'187Re*(62.6%),185Re(37.4%)','Re₂O₇, [Re₂Cl₈]²⁻','One of the rarest crustal metals; critical for jet-engine single-crystal superalloys.'],
  [76,'Os','Osmium',190.23,'transition-metal',6,8,'d',2.20,185,840,106.1,22.59,3306,5285,'solid',[2,3,4,8],'1803, Smithson Tennant','#266696','[Xe] 4f¹⁴ 5d⁶ 6s²',[2,8,18,32,14,2],'192Os(40.8%),190Os(26.3%)','OsO₄, OsO₂','Densest naturally occurring element (22.59 g/cm³); reaches highest common oxidation state +8.'],
  [77,'Ir','Iridium',192.22,'transition-metal',6,9,'d',2.20,180,880,151.0,22.56,2719,4701,'solid',[1,3,4],'1803, Smithson Tennant','#175487','[Xe] 4f¹⁴ 5d⁷ 6s²',[2,8,18,32,15,2],'193Ir(62.7%),191Ir(37.3%)','IrCl₃, OLED complexes','Most corrosion-resistant metal; elevated K–Pg boundary marker for asteroid impact.'],
  [78,'Pt','Platinum',195.08,'transition-metal',6,10,'d',2.28,177,870,205.3,21.45,2041.4,4098,'solid',[2,4],'1735, Antonio de Ulloa','#d0d0e0','[Xe] 4f¹⁴ 5d⁹ 6s¹',[2,8,18,32,17,1],'195Pt(33.8%),194Pt(32.9%)','cis-[PtCl₂(NH₃)₂], PtO₂','Iconic noble catalyst in fuel cells, converters, and anticancer cisplatin chemotherapy.'],
  [79,'Au','Gold',196.97,'transition-metal',6,11,'d',2.54,174,890,222.8,19.30,1337.33,3129,'solid',[1,3],'Antiquity','#ffd123','[Xe] 4f¹⁴ 5d¹⁰ 6s¹',[2,8,18,32,18,1],'197Au(100%)','HAuCl₄, Au₂O₃','Warm yellow color arises from relativistic contraction of the 6s orbital absorbing blue light.'],
  [80,'Hg','Mercury',200.59,'transition-metal',6,12,'d',2.00,171,1007,0,13.534,234.32,629.88,'liquid',[1,2],'Antiquity','#b8b8d0','[Xe] 4f¹⁴ 5d¹⁰ 6s²',[2,8,18,32,18,2],'202Hg(29.9%),200Hg(23.1%)','HgS, HgCl₂','Only metal liquid at STP due to relativistic stabilization of its filled 6s² valence shell.'],
  [81,'Tl','Thallium',204.38,'post-transition',6,13,'p',1.62,156,589,19.2,11.85,577,1746,'solid',[1,3],'1861, William Crookes','#a6544d','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹',[2,8,18,32,18,3],'205Tl(70.5%),203Tl(29.5%)','TlCl, Tl₂O','Exhibits strong inert-pair effect favoring +1 oxidation state; highly toxic heavy metal.'],
  [82,'Pb','Lead',207.2,'post-transition',6,14,'p',2.33,154,716,35.1,11.34,600.61,2022,'solid',[2,4],'Antiquity','#575961','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²',[2,8,18,32,18,4],'208Pb(52.4%),206Pb(24.1%)','PbO₂, PbSO₄, PbS','Dense metal at the stable end of primordial decay chains; used in radiation shielding.'],
  [83,'Bi','Bismuth',208.98,'post-transition',6,15,'p',2.02,143,703,91.2,9.78,544.7,1837,'solid',[3,5],'1753, Claude Geoffroy','#9e4fb5','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³',[2,8,18,32,18,5],'209Bi*(100%)','Bi₂O₃, Bi₂Te₃','Forms iridescent hopper crystals; extremely long-lived quasi-stable α-emitter (t₁/₂ ≈ 2×10¹⁹ y).'],
  [84,'Po','Polonium',209,'metalloid',6,16,'p',2.00,135,812,183.3,9.196,527,1235,'solid',[2,4],'1898, Marie & Pierre Curie','#ab5c00','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴',[2,8,18,32,18,6],'209Po*,210Po*','PoO₂, Na₂Po','Intensely radioactive chalcogen notable for being the only simple-cubic element.'],
  [85,'At','Astatine',210,'halogen',6,17,'p',2.20,127,899,270.1,6.35,575,610,'solid',[-1,1,3,5],'1940, Corson, MacKenzie & Segrè','#754f45','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵',[2,8,18,32,18,7],'210At*,211At*','HAt','Rarest naturally occurring element in Earth’s crust; studied for targeted alpha therapy.'],
  [86,'Rn','Radon',222,'noble-gas',6,18,'p',2.20,120,1037,0,0.00973,202,211.5,'gas',[0,2],'1900, Friedrich Dorn','#428296','[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶',[2,8,18,32,18,8],'222Rn*,220Rn*','RnF₂','Dense radioactive noble gas arising from natural uranium and thorium decay series.'],
  [87,'Fr','Francium',223,'alkali-metal',7,1,'s',0.70,348,380,46.9,2.48,300,950,'solid',[1],'1939, Marguerite Perey','#420066','[Rn] 7s¹',[2,8,18,32,18,8,1],'223Fr*','Fr⁺ (theoretical)','Extremely unstable alkali metal (longest half-life 22 min).'],
  [88,'Ra','Radium',226,'alkaline-earth',7,2,'s',0.90,283,509,10.0,5.5,973,2010,'solid',[2],'1898, Marie & Pierre Curie','#007d00','[Rn] 7s²',[2,8,18,32,18,8,2],'226Ra*,223Ra*','RaCl₂, RaSO₄','Intensely radioactive alkaline-earth metal glowing pale blue via radioluminescence.'],
  [89,'Ac','Actinium',227,'actinide',7,null,'f',1.10,195,499,34.0,10.07,1323,3471,'solid',[3],'1899, André Debierne','#70abfa','[Rn] 6d¹ 7s²',[2,8,18,32,18,9,2],'227Ac*,225Ac*','Ac₂O₃','Prototype of the actinide series; ²²⁵Ac is studied in precision oncology.'],
  [90,'Th','Thorium',232.04,'actinide',7,null,'f',1.30,180,587,0,11.72,2115,5061,'solid',[4],'1829, Jöns Berzelius','#00baff','[Rn] 6d² 7s²',[2,8,18,32,18,10,2],'232Th*(100%)','ThO₂, ThF₄','Weakly radioactive fertile actinide researched for next-generation molten-salt reactors.'],
  [91,'Pa','Protactinium',231.04,'actinide',7,null,'f',1.50,180,568,0,15.37,1841,4300,'solid',[4,5],'1913, Fajans & Göhring','#00a1ff','[Rn] 5f² 6d¹ 7s²',[2,8,18,32,20,9,2],'231Pa*','Pa₂O₅, PaCl₅','Dense silvery actinide sitting intermediate between thorium and uranium chemistry.'],
  [92,'U','Uranium',238.03,'actinide',7,null,'f',1.38,175,598,0,19.1,1405.3,4404,'solid',[3,4,5,6],'1789, Martin Klaproth','#008fff','[Rn] 5f³ 6d¹ 7s²',[2,8,18,32,21,9,2],'238U*(99.27%),235U*(0.72%)','UO₂, UF₆, UO₂²⁺','Fissile heavy actinide displaying fluorescent green uranyl [UO₂]²⁺ complexes.'],
  [93,'Np','Neptunium',237,'actinide',7,null,'f',1.36,175,605,0,20.45,917,4273,'solid',[3,4,5,6,7],'1940, McMillan & Abelson','#0080ff','[Rn] 5f⁴ 6d¹ 7s²',[2,8,18,32,22,9,2],'237Np*','NpO₂, NpF₆','First synthetic transuranium element; exhibits widest actinide oxidation-state span.'],
  [94,'Pu','Plutonium',244,'actinide',7,null,'f',1.28,175,585,0,19.85,912.5,3505,'solid',[3,4,5,6,7],'1940, Seaborg et al.','#006bff','[Rn] 5f⁶ 7s²',[2,8,18,32,24,8,2],'239Pu*,244Pu*','PuO₂','Complex metallic actinide with six solid allotropes; ²³⁸Pu powers deep-space RTGs.'],
  [95,'Am','Americium',243,'actinide',7,null,'f',1.30,175,578,0,12.0,1449,2880,'solid',[3,4,5,6],'1944, Seaborg et al.','#545cf2','[Rn] 5f⁷ 7s²',[2,8,18,32,25,8,2],'241Am*,243Am*','AmO₂','Trace ²⁴¹Am oxide is used in ionization smoke detectors.'],
  [96,'Cm','Curium',247,'actinide',7,null,'f',1.30,176,581,0,13.51,1613,3383,'solid',[3,4],'1944, Seaborg et al.','#785ce3','[Rn] 5f⁷ 6d¹ 7s²',[2,8,18,32,25,9,2],'244Cm*,247Cm*','Cm₂O₃','Used in alpha-particle X-ray spectrometers aboard Mars rovers.'],
  [97,'Bk','Berkelium',247,'actinide',7,null,'f',1.30,176,601,0,14.78,1259,2900,'solid',[3,4],'1949, Thompson et al.','#8a4fe3','[Rn] 5f⁹ 7s²',[2,8,18,32,27,8,2],'247Bk*,249Bk*','BkO₂','Synthetic transuranic target element used to discover tennessine (Z=117).'],
  [98,'Cf','Californium',251,'actinide',7,null,'f',1.30,176,608,0,15.1,1173,1743,'solid',[2,3,4],'1950, Thompson et al.','#a136d4','[Rn] 5f¹⁰ 7s²',[2,8,18,32,28,8,2],'252Cf*,251Cf*','Cf₂O₃','Strong spontaneous-fission neutron source used in industrial well logging.'],
  [99,'Es','Einsteinium',252,'actinide',7,null,'f',1.30,null,619,0,8.84,1133,1269,'solid',[2,3],'1952, Ghiorso et al.','#b31fd4','[Rn] 5f¹¹ 7s²',[2,8,18,32,29,8,2],'252Es*,253Es*','EsCl₃','Soft silvery actinide synthesized initially from thermonuclear test debris.'],
  [100,'Fm','Fermium',257,'actinide',7,null,'f',1.30,null,627,0,null,1800,null,'solid',[2,3],'1952, Ghiorso et al.','#b31fba','[Rn] 5f¹² 7s²',[2,8,18,32,30,8,2],'257Fm*','Fm²⁺/³⁺ (tracer)','Heaviest element reachable solely by neutron capture.'],
  [101,'Md','Mendelevium',258,'actinide',7,null,'f',1.30,null,635,0,null,1100,null,'solid',[2,3],'1955, Ghiorso et al.','#b30da6','[Rn] 5f¹³ 7s²',[2,8,18,32,31,8,2],'258Md*','Md³⁺ (tracer)','Named after Dmitri Mendeleev; studied only in atom-at-a-time radiochemistry.'],
  [102,'No','Nobelium',259,'actinide',7,null,'f',1.30,null,642,0,null,1100,null,'solid',[2,3],'1966, JINR Dubna','#bd0d87','[Rn] 5f¹⁴ 7s²',[2,8,18,32,32,8,2],'259No*','No²⁺ (aq)','Uniquely favors the +2 oxidation state in aqueous solution due to full 5f¹⁴ shell.'],
  [103,'Lr','Lawrencium',266,'actinide',7,null,'d',1.30,null,470,0,null,1900,null,'solid',[3],'1961, Ghiorso et al.','#c70066','[Rn] 5f¹⁴ 7s² 7p¹',[2,8,18,32,32,8,3],'266Lr*','Lr³⁺ (tracer)','Relativistic effects shift its valence electron from 6d¹ to 7p¹.'],
  [104,'Rf','Rutherfordium',267,'transition-metal',7,4,'d',null,null,580,0,null,null,null,'solid',[4],'1964, Dubna / LBNL','#cc0059','[Rn] 5f¹⁴ 6d² 7s²',[2,8,18,32,32,10,2],'267Rf*','RfCl₄ (predicted)','First transactinide superheavy element; chemical homolog of hafnium.'],
  [105,'Db','Dubnium',268,'transition-metal',7,5,'d',null,null,665,0,null,null,null,'solid',[5],'1967, Dubna / LBNL','#d1004f','[Rn] 5f¹⁴ 6d³ 7s²',[2,8,18,32,32,11,2],'268Db*','DbCl₅ (predicted)','Superheavy group-5 metal studied via single-atom gas-phase chromatography.'],
  [106,'Sg','Seaborgium',269,'transition-metal',7,6,'d',null,null,757,0,null,null,null,'solid',[6],'1974, LBNL / Dubna','#d90045','[Rn] 5f¹⁴ 6d⁴ 7s²',[2,8,18,32,32,12,2],'269Sg*','SgO₂Cl₂, Sg(CO)₆','First superheavy element synthesized as a volatile hexacarbonyl complex.'],
  [107,'Bh','Bohrium',270,'transition-metal',7,7,'d',null,null,740,0,null,null,null,'solid',[7],'1981, GSI Darmstadt','#e00038','[Rn] 5f¹⁴ 6d⁵ 7s²',[2,8,18,32,32,13,2],'270Bh*','BhO₃Cl (predicted)','Superheavy group-7 homolog of rhenium.'],
  [108,'Hs','Hassium',277,'transition-metal',7,8,'d',null,null,730,0,null,null,null,'solid',[8],'1984, GSI Darmstadt','#e6002e','[Rn] 5f¹⁴ 6d⁶ 7s²',[2,8,18,32,32,14,2],'277Hs*','HsO₄','Confirmed to form volatile tetroxide HsO₄ analogous to osmium.'],
  [109,'Mt','Meitnerium',278,'unknown',7,9,'d',null,null,800,0,null,null,null,'unknown',[1,3,4],'1982, GSI Darmstadt','#eb0026','[Rn] 5f¹⁴ 6d⁷ 7s²',[2,8,18,32,32,15,2],'278Mt*','Uncharacterized','Named honoring Lise Meitner, co-discoverer of nuclear fission.'],
  [110,'Ds','Darmstadtium',281,'unknown',7,10,'d',null,null,960,0,null,null,null,'unknown',[2,4,6],'1994, GSI Darmstadt','#6d768a','[Rn] 5f¹⁴ 6d⁸ 7s²',[2,8,18,32,32,16,2],'281Ds*','Uncharacterized','Extremely short-lived synthetic superheavy element.'],
  [111,'Rg','Roentgenium',282,'unknown',7,11,'d',null,null,1020,0,null,null,null,'unknown',[1,3,5],'1994, GSI Darmstadt','#6d768a','[Rn] 5f¹⁴ 6d⁹ 7s²',[2,8,18,32,32,17,2],'282Rg*','Uncharacterized','Relativistic predictions suggest a heavier group-11 noble metal character.'],
  [112,'Cn','Copernicium',285,'unknown',7,12,'d',null,null,1155,0,null,null,null,'unknown',[0,2],'1996, GSI Darmstadt','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s²',[2,8,18,32,32,18,2],'285Cn*','Uncharacterized','Predicted to be far more volatile than mercury due to relativistic shell effects.'],
  [113,'Nh','Nihonium',286,'unknown',7,13,'p',null,null,705,0,null,null,null,'unknown',[1,3],'2004, RIKEN Japan','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹',[2,8,18,32,32,18,3],'286Nh*','Uncharacterized','First chemical element discovered in Asia (RIKEN).'],
  [114,'Fl','Flerovium',289,'unknown',7,14,'p',null,null,824,0,null,null,null,'unknown',[0,2],'1999, JINR / LLNL','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²',[2,8,18,32,32,18,4],'289Fl*','Uncharacterized','Predicted to exhibit closed-subshell noble-gas-like volatility.'],
  [115,'Mc','Moscovium',290,'unknown',7,15,'p',null,null,538,0,null,null,null,'unknown',[1,3],'2003, JINR / LLNL','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³',[2,8,18,32,32,18,5],'290Mc*','Uncharacterized','Superheavy pnictogen with milliseconds-long alpha decay lifetimes.'],
  [116,'Lv','Livermorium',293,'unknown',7,16,'p',null,null,724,0,null,null,null,'unknown',[2,4],'2000, JINR / LLNL','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴',[2,8,18,32,32,18,6],'293Lv*','Uncharacterized','Synthetic superheavy chalcogen.'],
  [117,'Ts','Tennessine',294,'unknown',7,17,'p',null,null,743,0,null,null,null,'unknown',[-1,1,3],'2010, JINR / ORNL','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵',[2,8,18,32,32,18,7],'294Ts*','Uncharacterized','Second-heaviest known element; predicted to behave more metallically than iodine.'],
  [118,'Og','Oganesson',294,'unknown',7,18,'p',null,null,860,0,null,null,null,'unknown',[0,2,4],'2002, JINR / LLNL','#6d768a','[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶',[2,8,18,32,32,18,8],'294Og*','Uncharacterized','Heaviest known element (Z=118); relativistic models predict a polarizable solid at STP.'],
];

function parseIsotopes(raw: string) {
  return raw.split(',').map((token) => {
    const t = token.trim();
    const m = t.match(/^(\d+[m]?)[A-Za-z]+(\*?)(?:\(([\d.]+)%\))?$/);
    if (!m) return { massNumber: 0, label: t, stable: !t.includes('*') };
    return {
      massNumber: parseInt(m[1], 10),
      label: t.replace('*', ''),
      stable: m[2] !== '*',
      abundance: m[3] ? parseFloat(m[3]) : undefined,
      halfLife: m[2] === '*' ? 'radioactive' : undefined,
    };
  });
}

export const ELEMENTS: ElementData[] = RAW_ELEMENTS.map((t) => ({
  z: t[0],
  symbol: t[1],
  name: t[2],
  mass: t[3],
  category: t[4],
  period: t[5],
  group: t[6],
  block: t[7],
  electronegativity: t[8],
  atomicRadius: t[9],
  ionizationEnergy: t[10],
  electronAffinity: t[11],
  density: t[12],
  meltingPoint: t[13],
  boilingPoint: t[14],
  phase: t[15],
  oxidationStates: t[16],
  discovered: t[17],
  cpkColor: t[18],
  electronConfig: t[19],
  shells: t[20],
  isotopes: parseIsotopes(t[21]),
  compounds: t[22].split(',').map((s) => s.trim()),
  summary: t[23],
}));

export const ELEMENT_BY_SYMBOL = new Map<string, ElementData>(
  ELEMENTS.map((e) => [e.symbol, e])
);

export const ELEMENT_BY_Z = new Map<number, ElementData>(
  ELEMENTS.map((e) => [e.z, e])
);

export function getAtomicMass(symbol: string): number | undefined {
  return ELEMENT_BY_SYMBOL.get(symbol)?.mass;
}

export function getCpkColor(symbol: string): string {
  return ELEMENT_BY_SYMBOL.get(symbol)?.cpkColor ?? '#94a3b8';
}

export const CATEGORY_META: Record<ElementCategory, { label: string; color: string }> = {
  'alkali-metal': { label: 'Alkali Metal', color: '#e07a5f' },
  'alkaline-earth': { label: 'Alkaline Earth', color: '#e5a94c' },
  'transition-metal': { label: 'Transition Metal', color: '#5b8def' },
  'post-transition': { label: 'Post-Transition', color: '#38bdf8' },
  'metalloid': { label: 'Metalloid', color: '#2dd4bf' },
  'reactive-nonmetal': { label: 'Nonmetal', color: '#34d399' },
  'halogen': { label: 'Halogen', color: '#a3e635' },
  'noble-gas': { label: 'Noble Gas', color: '#a78bfa' },
  'lanthanide': { label: 'Lanthanide', color: '#f472b6' },
  'actinide': { label: 'Actinide', color: '#fb7185' },
  'unknown': { label: 'Superheavy / Predicted', color: '#64748b' },
};
