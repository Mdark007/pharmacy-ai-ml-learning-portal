import confetti from 'canvas-confetti';
import {
  Activity, Atom, BookOpen, Brain, Code, Compass, Cpu, Heart, Layers, MessageSquare, Network, SlidersHorizontal
} from 'lucide-react';
import { DailyMission, LabConfig, CustomSubjectEntry } from '../../types';

export type LabGameId = 'compound' | 'syntax' | 'logic' | 'quiz' | 'dnn' | 'pkSim';

export const LAB_IDS: LabGameId[] = ['compound', 'syntax', 'logic', 'quiz', 'dnn', 'pkSim'];

export interface CurriculumSubject {
  name: string;
  code: string;
  description: string;
  labType?: LabGameId;
  labName?: string;
  branches: string[];
  notes: string;
  isAiml?: boolean;
}

export const triggerCelebrationConfetti = () => {
  try {
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']
    });
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: ['#60a5fa', '#34d399', '#fbbf24']
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: ['#a78bfa', '#f472b6', '#38bdf8']
      });
    }, 200);
  } catch (e) {
    console.error("Confetti launch error:", e);
  }
};

export const INITIAL_CLASSMATES: any[] = [];

export const MISSION_TEMPLATES: {
  description: string;
  target: number;
  xpBonus: number;
  type: LabGameId;
}[] = [
  { description: "Build 1 compound in Compound Architect", target: 1, xpBonus: 120, type: 'compound' },
  { description: "Build 2 compounds in Compound Architect", target: 2, xpBonus: 200, type: 'compound' },
  { description: "Solve 1 Syntax Sprint challenge", target: 1, xpBonus: 100, type: 'syntax' },
  { description: "Solve 2 Syntax Sprint challenges", target: 2, xpBonus: 180, type: 'syntax' },
  { description: "Map 1 biological logic gate circuit", target: 1, xpBonus: 100, type: 'logic' },
  { description: "Map 2 biological logic gate circuits", target: 2, xpBonus: 180, type: 'logic' },
  { description: "Answer 1 question in Apothecary Core Quiz", target: 1, xpBonus: 80, type: 'quiz' },
  { description: "Answer 2 questions in Apothecary Core Quiz", target: 2, xpBonus: 150, type: 'quiz' },
  { description: "Run 1 classification test in Deep Kinase Lab", target: 1, xpBonus: 100, type: 'dnn' },
  { description: "Discover 1 drug inhibitor in Deep Kinase Lab", target: 1, xpBonus: 150, type: 'dnn' },
  { description: "Formulate 1 therapeutic dosage regimen in PK/PD Simulator", target: 1, xpBonus: 120, type: 'pkSim' },
  { description: "Stabilize 1 high-risk patient in PK/PD Simulator", target: 1, xpBonus: 160, type: 'pkSim' }
];

export function generateDailyMissions(): DailyMission[] {
  const shuffled = [...MISSION_TEMPLATES].sort(() => 0.5 - Math.random());
  const uniqueMissions: typeof MISSION_TEMPLATES = [];
  const seenTypes = new Set<string>();

  for (const item of shuffled) {
    if (!seenTypes.has(item.type)) {
      uniqueMissions.push(item);
      seenTypes.add(item.type);
    }
    if (uniqueMissions.length === 3) break;
  }

  const finalMissions = uniqueMissions.length === 3 ? uniqueMissions : shuffled.slice(0, 3);

  return finalMissions.map((t, idx) => ({
    id: `m-${Date.now()}-${idx}`,
    description: t.description,
    target: t.target,
    current: 0,
    xpBonus: t.xpBonus,
    completed: false,
    type: t.type
  }));
}

export const SUBJECTS_BY_CURRICULUM: {
  [course: string]: {
    [semester: number]: CurriculumSubject[];
  };
} = {
  'B.Pharm': {
    1: [
      {
        name: 'AI & ML in Pharmacy',
        code: 'PY-AIML',
        description: 'Hands-on AI/ML applications in molecular assembly, python chemistry code, logic gates, and deep learning models.',
        branches: ['Biocircuits & Gates', 'Cheminformatics Code', 'GNN Compound Designs', 'Deep Dosing Simulations'],
        notes: 'This subject integrates computer science algorithms directly into pharmaceutical discovery and clinical dosing.',
        isAiml: true
      },
      {
        name: 'Human anatomy and physiology-1',
        code: 'BP101T',
        description: 'Study of cellular, skeletal, muscular, and nervous signaling pathways.',
        branches: ['Cell Structure & Transport', 'Epithelial & Connective Tissues', 'Skeletal & Bone Signaling', 'Synaptic Action Potentials'],
        notes: 'Neuromuscular junction signaling: Neurons release Acetylcholine (ACh), which binds to nicotinic receptors on muscle membranes to trigger depolarization via sodium channels.'
      },
      {
        name: 'pharmaceutical analysis',
        code: 'BP102T',
        description: 'Principles and procedures of volumetric and electrochemical analysis.',
        branches: ['Acid-Base Volumetry', 'Potentiometry & Electrodes', 'Limit Tests for Heavy Metals', 'Calibration & Error Calculation'],
        notes: 'Normality (N) changes with temperature, whereas Molarity (M) does not. Indicators like Phenolphthalein transition at pH 8.3–10.0.'
      },
      {
        name: 'pharmaceutics',
        code: 'BP103T',
        description: 'Formulations, handled prescriptions, calculations and molecular structures.',
        branches: ['Biphasic Emulsions', 'Prescription Handling & Posology', 'Isotonicity Adjustments', 'Powders & Tablets'],
        notes: 'Young\'s Rule for pediatric dose calculation: (Age / (Age + 12)) * Adult Dose. Isotonic solutions must exert osmotic pressure equal to 0.9% NaCl.'
      },
      {
        name: 'communication skills',
        code: 'BP104T',
        description: 'Developing professional communication, reporting, and screening skills.',
        branches: ['Non-Verbal Gestures', 'Patient Counseling Models', 'Lab Report Writing', 'Barrier Resolution'],
        notes: 'Always apply the SOAP model (Subjective, Objective, Assessment, Plan) when taking clinical notes and counseling patients.'
      },
      {
        name: 'pharmaceutical inorganic chemistry',
        code: 'BP105T',
        description: 'Study of inorganic compounds used as active pharmaceutical ingredients.',
        branches: ['Limit Test for Iron', 'Saline Cathartics', 'Dental Fluorides', 'Antacids & Acidifiers'],
        notes: 'In the limit test for Iron, citric acid prevents precipitation of iron by ammonia by forming a soluble iron-citrate complex.'
      },
      {
        name: 'remedial mathematics',
        code: 'BP106T',
        description: 'Mathematical equations, calculus, matrices, and analytical pharmacy calculations.',
        branches: ['Partial Fractions', 'Logarithms & Matrices', 'Analytical Geometry', 'Differential Calculus'],
        notes: 'Review how calculus limits and derivatives calculate instant concentration decline rates in drug kinetics.'
      }
    ],
    2: [
      {
        name: 'Poc-1',
        code: 'BP201T',
        description: 'Introduction to alkanes, alkenes, conjugated dienes, halogen compounds, and carbon-oxygen organic systems.',
        branches: ['Isomerism & Nomenclature', 'Alkene Addition Kinetics', 'Halogenation Reactions', 'SN1 vs SN2 Mechanisms'],
        notes: 'Markovnikov\'s rule states that in electrophilic addition to unsymmetrical alkenes, the acidic hydrogen adds to the carbon with more hydrogens.'
      },
      {
        name: 'CAP',
        code: 'BP202T',
        description: 'Computer Applications in Pharmacy — information storage systems, database queries, and digital pharmacopeias.',
        branches: ['DBMS database queries', 'Web Dosing Systems', 'LIMS Lab systems', 'Bioinformatics basics'],
        notes: 'Structured Query Language (SQL) is used to create and manipulate relational pharmacy databases.'
      },
      {
        name: 'Pathophysiology',
        code: 'BP203T',
        description: 'Cellular pathology, homeostasis disruptions, chronic diseases, and systemic pathodynamics.',
        branches: ['Cell Injury pathways', 'Inflammation cascades', 'Neoplasms & Cancer', 'Autoimmune Signaling'],
        notes: 'Apoptosis is programmed cell death without triggering inflammation, whereas necrosis is pathological cell death accompanied by lysis and acute immune responses.'
      },
      {
        name: 'Hap-2',
        code: 'BP204T',
        description: 'Human Anatomy and Physiology II — study of nervous, digestive, cardiovascular, renal, and reproductive systems.',
        branches: ['Nervous System Signaling', 'Digestive Secretion Math', 'Renal Acid-Base Balance', 'Reproductive Endocrine'],
        notes: 'The nephron is the functional unit of kidney. Glomerular filtration rate (GFR) averages 125 mL/min.'
      },
      {
        name: 'Biochemistry',
        code: 'BP205T',
        description: 'Biosynthesis pathways, bioenergetics, amino acid transformations, and genetic translation.',
        branches: ['Glycolysis & Krebs Cycle', 'Oxidative Phosphorylation', 'Urea Cycle Pathways', 'DNA Replication Tensors'],
        notes: 'Krebs cycle produces 3 NADH, 1 FADH2, and 1 GTP per turn, yielding a total of 12 ATP equivalents.'
      },
      {
        name: 'EVS',
        code: 'BP206T',
        description: 'Environmental Sciences — ecology principles, toxicity pathways, and waste disposal regulations.',
        branches: ['Ecosystem Energy flow', 'Pollution toxicology', 'Waste neutralization', 'Natural Resources management'],
        notes: 'Eutrophication is the excessive enrichment of water bodies with nutrients, leading to structural oxygen depletion.'
      }
    ],
    3: [
      {
        name: 'Poc-2',
        code: 'BP301T',
        description: 'Pharmaceutical Organic Chemistry II — benzene, aromatic derivatives, phenols, fats, and oils.',
        branches: ['Aromaticity & Hückel\'s Rule', 'Electrophilic Aromatic Sub', 'Phenolic Acidity Constants', 'Analytical Value of Fats'],
        notes: 'Benzene undergoes electrophilic aromatic substitution rather than addition because substitution preserves the aromatic resonance energy.'
      },
      {
        name: 'Physical pharmaceutics-1',
        code: 'BP302T',
        description: 'States of matter, solubility distributions, complexation, and surface properties.',
        branches: ['Solubility & Cosolvents', 'Liquid Crystalline state', 'Surface Tension dynamics', 'Complexation Equilibrium'],
        notes: 'HLB (Hydrophilic-Lipophilic Balance) values range from 1 to 20. Low HLB (3–6) indicates w/o emulsifier; high HLB (8–18) indicates o/w emulsifier.'
      },
      {
        name: 'Pharmaceutical engineering',
        code: 'BP303T',
        description: 'Flow of fluids, heat transfer, evaporation, distillation, drying, and materials selection.',
        branches: ['Bernoulli\'s Fluid equation', 'Fourier\'s Law of Heat', 'Evaporator Efficiency', 'Fractional Distillation'],
        notes: 'Reynolds number (Re) dictates flow regime: Re < 2000 is laminar flow, while Re > 4000 is turbulent flow.'
      },
      {
        name: 'pharmaceutical microbiology',
        code: 'BP304T',
        description: 'Bacterial cell walls, sterilization audits, aseptic room design, and microbiological assays.',
        branches: ['Gram Staining Mechanics', 'Thermal Sterilization curves', 'Aseptic cleanroom design', 'Antibiotic Bioassays'],
        notes: 'Gram-positive bacteria have a thick peptidoglycan cell wall that retains the crystal violet-iodine complex during decolorization.'
      }
    ],
    4: [
      {
        name: 'POC 3',
        code: 'BP401T',
        description: 'Pharmaceutical Organic Chemistry III — stereochemical configurations, optical isomerism, and heterocyclic systems.',
        branches: ['Chirality & R/S System', 'Geometrical Isomerism', 'Heterocycle Synthesis (Furan/Pyrrole)', 'Beckmann Rearrangements'],
        notes: 'Enantiomers are non-superimposable mirror images that rotate plane-polarized light in opposite directions.'
      },
      {
        name: 'medicinal chemistry -1',
        code: 'BP402T',
        description: 'Medicinal Chemistry I — drug receptors, drug-receptor interactions, autonomic drug classes, and CNS structures.',
        branches: ['General Principles', 'Receptors SAR', 'Adrenergic Ligands', 'Cholinergic Signaling'],
        notes: 'Adrenergic agents act by stimulating or blocking adrenergic receptors (alpha and beta) regulating systemic cardiovascular output.'
      },
      {
        name: 'Physical pharmaceutics -2',
        code: 'BP403T',
        description: 'Colloidal dispersions, rheology systems, coarse suspensions, and micromeritics.',
        branches: ['Newtonian vs Non-Newtonian Flow', 'Thixotropy loops', 'Particle Size distributions', 'Suspension Sedimentation'],
        notes: 'Thixotropy is a reversible gel-to-sol transition. Newtonian systems exhibit a constant viscosity independent of shear rate.'
      },
      {
        name: 'Pharmacology',
        code: 'BP404T',
        description: 'General pharmacology principles, receptors, kinetics (ADME), and neuropharmacology.',
        branches: ['Pharmacokinetics kinetics', 'Receptor Action constants', 'Parasympathetic drugs', 'Sedative Hypnotics'],
        notes: 'G-Protein Coupled Receptors (GPCR) transduce signals via intracellular second messengers like cAMP, IP3, and DAG.'
      },
      {
        name: 'Pharmacognosy and  phytochemistry-1',
        code: 'BP405T',
        description: 'Crude drugs classification, cultivation, tissue culture, and primary plant metabolites.',
        branches: ['Pharmacognosy Systems', 'Alcaloid pathways', 'Plant tissue media', 'Carbohydrates & Lipids assays'],
        notes: 'Stas-Otto method is commonly used for the extraction and isolation of active phytoconstituents.'
      }
    ],
    5: [
      {
        name: 'Medicinal chemistry-2',
        code: 'BP501T',
        description: 'Antihistamines, cardiovascular agents, endocrine drugs, and antidiabetics SAR.',
        branches: ['SAR of Antihistamines', 'Vasodilators design', 'Oral Hypoglycemics SAR', 'Steroidal Hormones'],
        notes: 'Sulfonylureas stimulate insulin release from pancreatic beta cells by blocking ATP-sensitive potassium channels.'
      },
      {
        name: 'industrial pharmacy 1',
        code: 'BP502T',
        description: 'Preformulation testing, tablets compaction, capsule filling, and parenterals.',
        branches: ['Preformulation Kinetics', 'Tableting Excipients', 'Hard Gelatin capsule sizes', 'Parenteral pyrogen assays'],
        notes: 'Pyrogen testing is conducted using the LAL (Limulus Amebocyte Lysate) assay or the rabbit febrile test.'
      },
      {
        name: 'Pharmacology 2',
        code: 'BP503T',
        description: 'Cardiovascular pharmacology, blood-acting therapeutics, and endocrine regulation.',
        branches: ['Antihypertensives mechanism', 'Coagulation cascade blocks', 'Thyroid therapeutics', 'Immunopharmacology'],
        notes: 'Cardiac glycosides (like Digoxin) inhibit Na+/K+ ATPase, increasing intracellular calcium to enhance cardiac contractility.'
      },
      {
        name: 'Pharmacognosy and phytochemistry 2',
        code: 'BP504T',
        description: 'Secondary plant metabolites pathways, isolation, and industrial chromatography.',
        branches: ['Acetate-Mevalonate pathway', 'Glycoside structures', 'Industrial chromatography', 'Isolation of Alkaloids'],
        notes: 'Sennosides are anthraquinone glycosides that stimulate colon motility, acting as stimulant laxatives.'
      },
      {
        name: 'Pharmaceutical Jurisprudence',
        code: 'BP505T',
        description: 'Schedules, Pharmacy Act, patent regulations, and ethical guidelines.',
        branches: ['Schedule M / GMP requirements', 'Schedule Y Clinical Trials', 'Narcotic Act regulations', 'Pharmacy Council guidelines'],
        notes: 'Schedule M specifies Good Manufacturing Practices (GMP) and requirements for premises, plant, and equipment.'
      }
    ],
    6: [
      {
        name: 'Medicinal chemistry 3',
        code: 'BP601T',
        description: 'Antibiotics SAR, antimalarials, sulfonamides, and antiviral molecular structures.',
        branches: ['Beta-Lactam antibiotics SAR', 'Antimalarial synthesis', 'Sulfonamides binding', 'Antiviral inhibitors design'],
        notes: 'Beta-lactam antibiotics inhibit bacterial cell wall synthesis by binding irreversibly to Penicillin-Binding Proteins (PBPs).'
      },
      {
        name: 'pharmacology 3',
        code: 'BP602T',
        description: 'Chemotherapeutics, toxicology, immunomodulators, and gastrointestinal therapeutics.',
        branches: ['Antibiotic resistance mechanisms', 'Antitumor therapeutics', 'Toxicological antidotes', 'Anti-ulcer drug profiles'],
        notes: 'Alkylating agents cross-link DNA strands, preventing replication and transcription in cancer cells.'
      },
      {
        name: 'herbal drug technology',
        code: 'BP603T',
        description: 'Herbal formulations, standardization, cosmetics, and nutraceutical safety audits.',
        branches: ['Herbal raw material assays', 'Herbal cosmetics formulation', 'Nutraceutical regulations', 'WHO Standardization audits'],
        notes: 'WHO guidelines for standardization of herbal drugs include limits for pesticide residues, heavy metals, and microbial load.'
      },
      {
        name: 'Bio pharmaceutics and pharmacokinetics',
        code: 'BP604T',
        description: 'Absorption mechanisms, compartment models, bioequivalence, and clearance math.',
        branches: ['Passive diffusion mechanics', 'Compartment distribution model', 'Bioequivalence protocols', 'Clearance excretion kinetics'],
        notes: 'Bioequivalence (BE) is established if the 90% confidence interval for AUC and Cmax ratios falls within 80–125%.'
      },
      {
        name: 'Pharmaceutical biotechnology',
        code: 'BP605T',
        description: 'Recombinant DNA tech, enzyme immobilization, and biosensor systems.',
        branches: ['Vector plasmid design', 'Monoclonal antibodies', 'Enzyme immobilization', 'Fermentation setups'],
        notes: 'Hybridoma technology merges antibody-producing B-cells with myeloma cells to synthesize monoclonal antibodies.'
      },
      {
        name: 'Quality assurance',
        code: 'BP606T',
        description: 'Quality control procedures, validation protocols, ISO models, and calibration audits.',
        branches: ['QA vs QC definitions', 'Equipment qualification phases', 'ISO 9000 & ICH guidelines', 'Warehouse inventory audits'],
        notes: 'ICH (International Council for Harmonisation) Q2 guidelines detail validation of analytical procedures.'
      }
    ],
    7: [
      {
        name: 'Instrumental Methods of Analysis',
        code: 'BP701T',
        description: 'HPLC, gas chromatography, mass spectroscopy, and atomic absorption.',
        branches: ['HPLC Chromatograms', 'Gas Chromatography setups', 'Mass Spec fragments', 'Fluorimetry assays'],
        notes: 'HPLC separates compounds based on partition coefficients between a liquid mobile phase and a solid stationary phase.'
      },
      {
        name: 'Industrial Pharmacy II',
        code: 'BP702T',
        description: 'Pilot plant scale-up, technology transfer, and regulatory affairs validation.',
        branches: ['Scale-up protocols', 'Technology transfer models', 'SUPAC guidelines', 'WHO GMP qualifications'],
        notes: 'Scale-Up and Post-Approval Changes (SUPAC) guidelines regulate modifications made to formulation and process parameters.'
      },
      {
        name: 'Pharmacy Practice',
        code: 'BP703T',
        description: 'Hospital structure, prescription monitoring, drug store layout, and patient counseling.',
        branches: ['Medication distribution rules', 'Drug information centers', 'Therapeutic committees', 'ADR reporting protocols'],
        notes: 'The Pharmacy and Therapeutics Committee (PTC) is responsible for developing and maintaining the hospital drug formulary.'
      },
      {
        name: 'Novel Drug Delivery System (NDDS)',
        code: 'BP704T',
        description: 'Targeted delivery, liposomes, nanoparticles, transdermal, and ocular delivery systems.',
        branches: ['Liposome encapsulation', 'Transdermal patches mechanics', 'Microencapsulation systems', 'Ocular inserts technology'],
        notes: 'Liposomes are spherical vesicles composed of phospholipid bilayers that can encapsulate both hydrophilic and lipophilic drugs.'
      }
    ],
    8: [
      {
        name: 'Biostatistics and Research Methodology',
        code: 'BP801T',
        description: 'Biostatistical parametric tests, clinical trial designs, and statistical software tools.',
        branches: ['Parametric checks', 'Null hypothesis testing', 'Statistical software tools', 'Clinical trial math'],
        notes: 'Statistical validation requires defining alpha error, beta error, sample size, and variance metrics.'
      },
      {
        name: 'Social and Preventive Pharmacy',
        code: 'BP802T',
        description: 'National health programs, nutrition, hygiene, and public health guidelines.',
        branches: ['Malaria national programs', 'Hygiene standards', 'Prevention pathways', 'WHO public health guidelines'],
        notes: 'Preventive pharmacy aims to resolve communicable and non-communicable diseases at community scales.'
      },
      {
        name: 'Pharma Marketing Management',
        code: 'BP803T',
        description: 'Pharmaceutical marketing channels, sales force management, and product positioning.',
        branches: ['Product Life Cycle', 'Pharma Marketing Channels', 'Sales Force Target Audits', 'Pricing Regulations'],
        notes: 'Marketing management focuses on the four Ps: Product, Price, Place, and Promotion in the pharma sector.'
      },
      {
        name: 'Pharmaceutical Regulatory Science',
        code: 'BP804T',
        description: 'DMF filing guidelines, IND/NDA requirements, and international drug regulations.',
        branches: ['DMF Filing Formats', 'IND/NDA Regulatory Phases', 'Common Technical Document (CTD)', 'Orphan Drug Designations'],
        notes: 'The Common Technical Document (CTD) format is used to submit registration applications across ICH regions.'
      }
    ]
  },
  'Pharm.D': {
    1: [
      {
        name: 'AI & ML in Pharmacy',
        code: 'PY-AIML-PD1',
        description: 'Interactive computational simulations and algorithmic workflows tailored for doctor of pharmacy tasks.',
        branches: ['Bio-Logic Gate Matchers', 'Computational Dose Response', 'Deep Clinical Classifiers', 'SMILES Molecular Syntax'],
        notes: 'Explore clinical QSAR modeling and how to automate pediatric dosing rules using python scripts.',
        isAiml: true
      },
      {
        name: 'Human Anatomy and Physiology',
        code: 'PD1.1',
        description: 'Comprehensive study of organs and biological human body structures.',
        branches: ['Organ System Physiology', 'Muscle Fiber Contraction', 'Cardiovascular Flow', 'Nervous Pathways'],
        notes: 'Review how biological logic gates represent muscular contraction. Calcium ions act as the AND-gate switch releasing Troponin inhibition.'
      },
      {
        name: 'Pharmaceutics',
        code: 'PD1.2',
        description: 'Introduction to preparation and dispensing of standard dosage forms.',
        branches: ['Liquid Dosage Forms', 'Suppositories & Ointments', 'Incompatibilities', 'Powder Mixing'],
        notes: 'Chemical incompatibilities often result in precipitation or color change. Check pH values and solubility constants.'
      },
      {
        name: 'Medicinal Biochemistry',
        code: 'PD1.3',
        description: 'Chemical processes and transformations inside cellular systems.',
        branches: ['Glycolysis & Krebs Cycle', 'Enzyme Kinetics (Km, Vmax)', 'Lipid Metabolism', 'Protein Synthesis'],
        notes: 'The Michaelis-Menten constant (Km) is inversely proportional to enzyme-substrate affinity. A lower Km indicates tighter binding.'
      },
      {
        name: 'Pharmaceutical Organic Chemistry',
        code: 'PD1.4',
        description: 'Fundamental concepts, stereochemistry, and organic mechanisms.',
        branches: ['Nucleophilic Substitution (Sn1/Sn2)', 'Electrophilic Addition', 'Aromaticity', 'Stereoisomers'],
        notes: 'Sn2 reactions occur in a single step with inversion of configuration (Walden Inversion), favored by polar aprotic solvents.'
      },
      {
        name: 'Pharmaceutical Inorganic Chemistry',
        code: 'PD1.5',
        description: 'Inorganic pharmacopeial agents, assays, and quality control.',
        branches: ['Limit Tests', 'Electrolyte Replacers', 'Trace Mineral Supplements', 'Assay Methods'],
        notes: 'Limit tests are semi-quantitative tests designed to identify and control small quantities of impurities in active substances.'
      }
    ],
    2: [
      {
        name: 'Pathophysiology',
        code: 'PD2.1',
        description: 'Basic principles of cell injury, tissue response, inflammation and clinical disorders.',
        branches: ['Cell Injury & Repair', 'Inflammation Signaling', 'Cancer Pathogenesis', 'Immunology Basics'],
        notes: 'Reversible cell injury leads to swelling and fatty change, while irreversible injury results in necrosis or apoptosis.'
      },
      {
        name: 'Community Pharmacy',
        code: 'PD2.2',
        description: 'Professional practices, prescriptions audits, OTC safety and health screening programs.',
        branches: ['Prescription Audit', 'OTC Medication Safety', 'Health Screening Programs', 'Patient Counseling'],
        notes: 'Pharmacist counseling should cover dose, frequency, route, key side effects, and storage instructions.'
      },
      {
        name: 'Pharmacology-1',
        code: 'PD2.3',
        description: 'Basic study of drugs, dynamics, kinetics, and autonomic signaling pathways.',
        branches: ['Pharmacokinetics (ADME)', 'Receptor Transduction', 'ANS Pharmacology', 'Cardiovascular Drugs'],
        notes: 'Bioavailability (F) is the fraction of active drug that reaches systemic circulation. IV route has F = 100%.'
      },
      {
        name: 'Pharmaceutical Microbiology',
        code: 'PD2.4',
        description: 'Identification of microbes, sterilization protocols, assays, and immunology tests.',
        branches: ['Sterilization Assays', 'Bacterial Culture Media', 'Disinfectant Testing', 'Staining Techniques'],
        notes: 'Autoclaving at 121°C for 15 minutes under 15 psi kills all vegetative cells and heat-resistant spores.'
      },
      {
        name: 'Pharmacognosy and Phytopharmaceuticals',
        code: 'PD2.5',
        description: 'Natural origin crude drugs, extraction methods and active phytochemical profiling.',
        branches: ['Phytochemical Isolation', 'Alkaloids & Glycosides', 'Plant Tissue Culture', 'Crude Drug Evaluation'],
        notes: 'Saponin glycosides form a persistent froth when shaken with water due to their surfactant properties.'
      },
      {
        name: 'Pharmacotherapeutics-1',
        code: 'PD2.6',
        description: 'Clinical pharmacotherapy guidelines for cardiovascular, respiratory, and endocrine disorders.',
        branches: ['Cardiovascular Therapy', 'Respiratory Therapeutics', 'Endocrine Dosing', 'Ophthalmology Guidelines'],
        notes: 'ACE inhibitors block angiotensin II synthesis, lowering blood pressure and offering cardio-protection.'
      }
    ],
    3: [
      {
        name: 'Medicinal Chemistry',
        code: 'PD3.1',
        description: 'Chemical structures, SAR of synthetic active drugs, and metabolism pathways.',
        branches: ['SAR of Adrenergic Ligands', 'Drug Metabolism Pathways', 'Prodrug Conversions', 'Bioisosteric Replacements'],
        notes: 'Replacing a hydrogen atom with fluorine can block metabolic oxidation due to the strong C-F bond.'
      },
      {
        name: 'Pharmacology-2',
        code: 'PD3.2',
        description: 'In-depth mechanisms of renal, renal-adrenal, blood-acting and endocrine drugs.',
        branches: ['Autacoids signaling', 'Renal Pharmacology', 'Chemotherapy dosing', 'Hormone antagonists'],
        notes: 'Loop diuretics (like Furosemide) inhibit the Na-K-2Cl cotransporter in the thick ascending limb of loop of Henle.'
      },
      {
        name: 'Pharmaceutical Analysis',
        code: 'PD3.3',
        description: 'Advanced volumetric analysis, chromatography resolutions, and UV-Vis spectroscopy protocols.',
        branches: ['Chromatography Resolution', 'UV-Vis Absorbance', 'IR Spectroscopy', 'Electrochemical Titrations'],
        notes: 'Beer-Lambert Law: A = e * b * c. Absorbance is directly proportional to concentration and path length.'
      },
      {
        name: 'Pharmacotherapeutics-2',
        code: 'PD3.4',
        description: 'Infectious diseases treatment regimens, oncology therapeutics, and skin therapies.',
        branches: ['Infectious Diseases', 'Cancer Chemotherapy', 'Dermatology Regimens', 'Bone & Joint Disorders'],
        notes: 'Empiric antibiotic therapy should target the most likely causative pathogens before culture results return.'
      },
      {
        name: 'Pharmaceutical Formulations',
        code: 'PD3.5',
        description: 'Dosage forms manufacturing, novel drug delivery technology, and stability studies.',
        branches: ['Parenteral Admixtures', 'Sustained Release Tech', 'Novel Drug Delivery (NDDS)', 'Stability Testing'],
        notes: 'Zero-order release systems deliver a constant amount of drug per unit time, independent of concentration.'
      },
      {
        name: 'Pharmaceutical Jurisprudence',
        code: 'PD3.6',
        description: 'Study of pharmaceutical acts, drug regulations, guidelines, and ethics codes.',
        branches: ['Drugs & Cosmetics Act 1940', 'Pharmacy Act 1948', 'DPCO Guidelines', 'Intellectual Property Rights'],
        notes: 'Schedule H drugs require a prescription from a Registered Medical Practitioner and must carry the Rx warning.'
      }
    ],
    4: [
      {
        name: 'Clinical Pharmacy',
        code: 'PD4.1',
        description: 'Ward rounds participation, adverse drug reaction monitoring, and history audits.',
        branches: ['Ward Round Participation', 'Adverse Drug Reactions (ADR)', 'Drug Interaction Audits', 'Medication History Interview'],
        notes: 'Medication reconciliation prevents errors like omissions, duplications, and dosing discrepancies during care transitions.'
      },
      {
        name: 'Hospital Pharmacy',
        code: 'PD4.2',
        description: 'Drug formulary management, sterile supplies setup, and storage layout audits.',
        branches: ['Formulary Management', 'Drug Store Organization', 'Inventory Control (ABC/VED)', 'Central Sterile Supply (CSSD)'],
        notes: 'ABC analysis classifies inventory based on annual usage value (A: high value, B: moderate, C: low value).'
      },
      {
        name: 'Pharmacotherapeutics-3',
        code: 'PD4.3',
        description: 'Clinical pharmacotherapy guidelines for gastrointestinal, neurological, and psychiatric conditions.',
        branches: ['Gastrointestinal Dosing', 'Neurology Regimens', 'Psychiatric Pharmacotherapy', 'Hematology Guidelines'],
        notes: 'Proton pump inhibitors irreversibly block the H+/K+ ATPase enzyme in gastric parietal cells.'
      },
      {
        name: 'Biostatistics & Research Methodology',
        code: 'PD4.4',
        description: 'Statistical methods, clinical trial designs, and research validations.',
        branches: ['Hypothesis Testing (t-test)', 'ANOVA & Regression', 'Clinical Trial Design', 'Parametric vs Non-parametric'],
        notes: 'A p-value less than 0.05 is generally considered statistically significant, rejecting the null hypothesis.'
      },
      {
        name: 'Biopharmaceutics & Pharmacokinetics',
        code: 'PD4.5',
        description: 'Mathematical clearance models, bio-distribution volume calculations, and half-life formulas.',
        branches: ['Volume of Distribution (Vd)', 'Clearance (Cl) Equations', 'Compartment Modeling', 'Non-linear Elimination'],
        notes: 'Clearance (Cl) is the volume of plasma cleared of drug per unit time. Cl = Vd * Kel.'
      },
      {
        name: 'Clinical Toxicology',
        code: 'PD4.6',
        description: 'Antidote guidelines for toxicology overdoses and heavy metal toxins.',
        branches: ['Antidote Protocols', 'Heavy Metal Poisoning', 'Organophosphate Toxicity', 'Abuse Substance Screen'],
        notes: 'Atropine acts as a competitive antagonist at muscarinic receptors to treat organophosphate poisoning.'
      }
    ],
    5: [
      {
        name: 'Clinical Research',
        code: 'PD5.1',
        description: 'Introduction to trial phases, IRB protocols, GCP compliance, and consent validations.',
        branches: ['Phase I-IV Trials', 'GCP & Helsinki Declaration', 'IRB/IEC Protocols', 'Informed Consent Forms'],
        notes: 'Phase I trials test safety and pharmacokinetics in a small group of healthy volunteers.'
      },
      {
        name: 'Clinical Pharmacokinetics & Pharmacotherapeutic Drug Monitoring',
        code: 'PD5.2',
        description: 'TDM tuning for narrow therapeutic index medicines, serum analysis, and dosing adjustment math.',
        branches: ['Narrow Therapeutic Index', 'Nomograms & Dosing', 'Serum Peak/Trough levels', 'Phenytoin/Digoxin Tuning'],
        notes: 'Therapeutic Drug Monitoring is essential for drugs with narrow safety margins like Digoxin, Lithium, and Gentamicin.'
      },
      {
        name: 'Pharmacoepidemiology & Pharmacoeconomics',
        code: 'PD5.3',
        description: 'Economic CEA evaluation of clinical drug therapies, post-market audits and utility models.',
        branches: ['Cost-Effectiveness (CEA)', 'Cost-Benefit (CBA)', 'Cohort & Case-Control', 'Post-Marketing Vigilance'],
        notes: 'Cost-utility analysis measures outcomes in Quality-Adjusted Life Years (QALYs) to compare healthcare interventions.'
      }
    ]
  },
  'M.Pharm': {
    1: [
      {
        name: 'AI & ML in Pharmacy',
        code: 'PY-AIML-MP',
        description: 'Advanced deep learning models, GNN chemical matrices, and molecular docking algorithms.',
        branches: ['Tensor Model Layers', 'SMILES Generative AI', 'Kinase Inhibitor Classifiers', 'Clinical PK/PD Curves'],
        notes: 'Harness advanced multi-layer perceptrons to predict ADMET absorption metrics directly from chemical structures.',
        isAiml: true
      },
      {
        name: 'Modern Pharmaceutical Analytical Techniques',
        code: 'MPA101T',
        description: 'Advanced structural characterization using MS, NMR, and Chromatography.',
        branches: ['1D/2D NMR Interpretation', 'Mass Spec Fragmentation', 'HPLC Column Dynamics', 'FTIR Absorption bands'],
        notes: 'In NMR, spin-spin coupling constants (J-value) help identify neighbor proton configurations. Chemical shifts (ppm) indicate shielding environments.'
      },
      {
        name: 'Advanced Organic Chemistry I',
        code: 'MPC102T',
        description: 'Advanced synthetic pathways and organic reaction mechanisms.',
        branches: ['Retrosynthetic Analysis', 'Asymmetric Synthesis', 'Transition Metal Catalysis', 'Reactive Intermediates'],
        notes: 'Retrosynthesis focuses on breaking target molecules into synthons using strategic disconnections. Identify functional group interconversions (FGI).'
      },
      {
        name: 'Advanced Medicinal Chemistry',
        code: 'MPC103T',
        description: 'Target-based drug design, QSAR modeling, and virtual screening.',
        branches: ['QSAR Hammett Parameters', 'Molecular Docking Tensors', 'Pharmacophore Mapping', 'ADMET Property Profiles'],
        notes: 'Hammett equation describes linear free-energy relationships in benzoic acid derivatives, indicating electronic substituent effects (sigma).'
      },
      {
        name: 'Chemistry of Natural Products',
        code: 'MPC104T',
        description: 'Isolation and structure-activity relationships of phytochemicals.',
        branches: ['Alkaloids Classification', 'Terpenoids Pathways', 'Glycosides Assays', 'Phytochemical Isolation'],
        notes: 'Alkaloids are basic nitrogenous compounds mostly of plant origin. They form insoluble precipitates with Wagner\'s and Mayer\'s reagents.'
      }
    ]
  }
};

export const getSubjectsForCurriculum = (course: string, semester: number): CurriculumSubject[] => {
  const courseMap = SUBJECTS_BY_CURRICULUM[course];
  const academicSubjects = (courseMap && courseMap[semester]) ? courseMap[semester] : [
    {
      name: `${course} Core Specialty I`,
      code: `PH-${semester}01`,
      description: `Curriculum-aligned advanced subject for ${course} students.`,
      branches: ['Subject Core Theories', 'Advanced Terminology', 'Academic Frameworks', 'Clinical Contexts'],
      notes: 'Ensure you review the baseline clinical guidelines and core concepts for this advanced level.'
    },
    {
      name: `${course} Computational Analysis`,
      code: `PH-${semester}02`,
      description: `Cheminformatics and molecular structures.`,
      branches: ['Cheminformatics Basics', 'Target docking configs', 'LogP validations'],
      notes: 'Focus on chemical structures and limit tests.'
    }
  ];

  const hasAiml = academicSubjects.some(sub => sub.isAiml);

  if (!hasAiml) {
    return [
      {
        name: 'AI & ML in Pharmacy',
        code: `PY-AIML-${semester}`,
        description: `Advanced computation, machine learning, and neural network simulations for semester ${semester}.`,
        branches: ['Deep Target Classification', 'QSAR Weight Optimizations', 'Biomarker Signal Gates', 'Algorithm Syntax Compilation'],
        notes: 'Harness advanced multi-layer neural networks and python script compilations to automate pharmacological predictions.',
        isAiml: true
      },
      ...academicSubjects
    ];
  }

  return academicSubjects;
};

export const getIconForLabType = (labType?: string, subName?: string) => {
  if (labType === 'compound') return Atom;
  if (labType === 'syntax') return Code;
  if (labType === 'logic') return Network;
  if (labType === 'quiz') return BookOpen;
  if (labType === 'dnn') return Cpu;
  if (labType === 'pkSim') return Activity;
  const lower = (subName || '').toLowerCase();
  if (lower.includes('anatomy') || lower.includes('physiology')) return Heart;
  if (lower.includes('analysis')) return SlidersHorizontal;
  if (lower.includes('pharmaceutics')) return Layers;
  if (lower.includes('communication')) return MessageSquare;
  if (lower.includes('chemistry')) return Atom;
  if (lower.includes('math')) return Compass;
  if (lower.includes('ai') || lower.includes('ml')) return Brain;
  return BookOpen;
};

export const mapLabTypeToCategory = (labType?: string) => {
  if (!labType) return 'none';
  if (labType === 'compound') return 'chemistry';
  if (labType === 'syntax') return 'code';
  if (labType === 'logic') return 'circuits';
  if (labType === 'quiz') return 'quiz';
  if (labType === 'dnn') return 'ml';
  if (labType === 'pkSim') return 'clinical';
  return 'all';
};

export function getLabModules(student: any) {
  const isBPharmSem1 = student?.college?.course === 'B.Pharm' && student?.college?.semester === 1;
  const gamesPlayed = student?.gamesPlayed || {};
  return [
    {
      id: 'compound' as const,
      name: 'Compound Architect (GNN)',
      cat: 'chemistry',
      typeLabel: 'GNN MOLECULES',
      location: '🧪 Dept. of Pharmaceutical Chemistry',
      num: 1,
      icon: Atom,
      bgGradient: 'from-blue-600 via-indigo-600 to-purple-800',
      bgImg: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop',
      altText: '3D chemical molecule and atomic valence bonding simulation preview for Compound Architect lab',
      specs: ['4 Atom Types', '4.5 Valence', 'GNN LogP'],
      desc: 'Assemble pharmaceutical compounds on an interactive structural grid. Trigger deep Graph Neural Networks (GNN) to test valence and predict LogP, docking targets, and mutagenic safety profiles!',
      played: gamesPlayed.compoundBuilder || 0,
      xp: '+150 - 400 XP',
      maxXP: 400
    },
    {
      id: 'syntax' as const,
      name: 'Syntax Sprint (Code Desk)',
      cat: 'code',
      typeLabel: 'PYTHON RDKIT',
      location: '💻 Cheminformatics & Python Desk',
      num: 2,
      icon: Code,
      bgGradient: 'from-slate-800 via-blue-900 to-slate-950',
      bgImg: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
      altText: 'Python code editor and RDKit cheminformatics terminal compiler preview for Syntax Sprint',
      specs: ['Python 3.11', 'PyTorch 2.0', 'Live Compiler'],
      desc: 'Practice essential cheminformatics and ML coding syntax in Python. Spot errors, fill blanks, and compile real codes utilizing leading packages like RDKit, Scikit-Learn, and PyTorch.',
      played: gamesPlayed.syntaxSprint || 0,
      xp: '+200 - 300 XP',
      maxXP: 300
    },
    {
      id: 'logic' as const,
      name: isBPharmSem1 ? 'HAP Bio-Signal Circuits' : 'Logic Gate Matching (Biocircuits)',
      cat: 'circuits',
      typeLabel: isBPharmSem1 ? 'HAP PHYSIOLOGY' : 'BIOCIRCUITS',
      location: isBPharmSem1 ? '🧬 Human Anatomy & Physiology I' : '🧬 Molecular Biology & Biocircuits',
      num: 3,
      icon: Network,
      bgGradient: 'from-indigo-700 via-purple-700 to-pink-800',
      bgImg: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop',
      altText: 'Microprocessor circuit board and cellular bio-signal logic gate diagram preview',
      specs: isBPharmSem1 ? ['Neuromuscular Junction', 'Synaptic Fire', 'Action Potentials'] : ['AND / XOR Gates', 'Biomarkers', 'Synaptic Fire'],
      desc: isBPharmSem1
        ? 'Configure complex bio-signal gates representing skeletal and muscular action potentials. Match cellular voltage gates and receptor switches.'
        : 'Configure complex cellular gates corresponding to physiological behaviors (Competitive Inhibitions, Synaptic Potential Synergy). Interface binary switches and match gates.',
      played: gamesPlayed.logicGates || 0,
      xp: '+150 - 300 XP',
      maxXP: 300
    },
    {
      id: 'quiz' as const,
      name: 'Apothecary AI Core Quiz',
      cat: 'quiz',
      typeLabel: 'AI ACADEMY',
      location: '🎓 AI & Virtual Screening Academy',
      num: 4,
      icon: BookOpen,
      bgGradient: 'from-blue-700 via-sky-600 to-indigo-900',
      bgImg: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
      altText: 'Pharmaceutical science study workspace with question bank and competence evaluation preview',
      specs: ['AlphaFold 3', 'Virtual Screen', 'SMILES Tokens'],
      desc: 'Test your high-level conceptual knowledge of state-of-the-art computational pharmacology. Answer curated expert questions about virtual screening systems, SMILES encoders, and graph layers.',
      played: gamesPlayed.quiz || 0,
      xp: '+100 - 500 XP',
      maxXP: 500
    },
    {
      id: 'dnn' as const,
      name: 'Deep Kinase Inhibitor Lab',
      cat: 'ml',
      typeLabel: 'DEEP LEARNING',
      location: '⚡ Deep Learning Kinase Division',
      num: 5,
      icon: Cpu,
      bgGradient: 'from-purple-800 via-indigo-900 to-blue-950',
      bgImg: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
      altText: 'Deep neural network kinase inhibitor training loss and decision boundary curve preview',
      specs: ['Dense Hidden Layers', 'Learning Rate 0.01', 'LogP MW Vectors'],
      desc: 'Step into a real deep learning laboratory. Set input features, configure multiple dense hidden layer configurations, set optimal learning rates, and run interactive model classifiers.',
      played: gamesPlayed.drugDiscovery || 0,
      xp: '+200 - 450 XP',
      maxXP: 450
    },
    {
      id: 'pkSim' as const,
      name: 'Clinical Pharmacokinetics (PK/PD)',
      cat: 'clinical',
      typeLabel: 'CLINICAL PK/PD',
      location: '🏥 Clinical PK/PD Department',
      num: 6,
      icon: Activity,
      bgGradient: 'from-sky-600 via-blue-700 to-indigo-900',
      bgImg: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=800&auto=format&fit=crop',
      altText: 'Clinical pharmacokinetics one-compartment IV bolus concentration time decay curve simulator preview',
      specs: ['Dosage Intervals', 'Steady State', 'Gentamicin Curve'],
      desc: 'Formulate dosage regimens for Gentamicin, Theophylline, and Vancomycin. Adjust doses, intervals, and administration routes in real-time on a dynamic concentration curve.',
      played: gamesPlayed.pkSim || 0,
      xp: '+200 - 400 XP',
      maxXP: 400
    }
  ];
}

/**
 * Merges base laboratory modules with Admin CMS overrides / custom labs.
 */
export function mergeLabModules(student: any, customLabs?: LabConfig[], includeDisabled = false) {
  const base = getLabModules(student).map((lab) => ({
    ...lab,
    enabled: true,
    isCustom: false,
    href: `/dashboard/labs/${lab.id}/`
  }));

  if (!customLabs || customLabs.length === 0) {
    return base;
  }

  const overridesMap = new Map(customLabs.map((l) => [l.id, l]));
  const merged = base.map((lab) => {
    const override = overridesMap.get(lab.id);
    if (!override) return lab;
    return {
      ...lab,
      name: override.name || lab.name,
      cat: override.cat || lab.cat,
      typeLabel: override.typeLabel || lab.typeLabel,
      location: override.location || lab.location,
      desc: override.desc || lab.desc,
      specs: override.specs?.length ? override.specs : lab.specs,
      bgImg: override.bgImg || lab.bgImg,
      xp: override.xp || lab.xp,
      maxXP: typeof override.maxXP === 'number' ? override.maxXP : lab.maxXP,
      href: override.href || lab.href,
      enabled: override.enabled !== false,
    };
  });

  // Append newly created custom labs added by Admin
  customLabs.forEach((cl) => {
    if (!merged.some((m) => m.id === cl.id)) {
      merged.push({
        id: cl.id as any,
        name: cl.name,
        cat: cl.cat || 'chemistry',
        typeLabel: cl.typeLabel || 'CUSTOM LAB',
        location: cl.location || '🧪 Custom Faculty Laboratory',
        num: merged.length + 1,
        icon: getIconForLabType(cl.cat, cl.name),
        bgGradient: 'from-teal-700 via-blue-800 to-slate-900',
        bgImg: cl.bgImg || 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop',
        altText: cl.altText || cl.name,
        specs: cl.specs?.length ? cl.specs : ['Custom Module', 'Faculty Configured'],
        desc: cl.desc,
        played: 0,
        xp: cl.xp || '+250 XP',
        maxXP: cl.maxXP || 250,
        href: cl.href || '/dashboard/labs/compound/',
        enabled: cl.enabled !== false,
        isCustom: true,
      });
    }
  });

  return includeDisabled ? merged : merged.filter((m) => m.enabled !== false);
}

/**
 * Merges base curriculum subjects with Admin CMS edits / newly created subjects.
 */
export function mergeSubjectsWithAdmin(
  course: string,
  semester: number,
  customSubjects?: CustomSubjectEntry[]
): CurriculumSubject[] {
  const base = getSubjectsForCurriculum(course, semester);
  if (!customSubjects || customSubjects.length === 0) {
    return base;
  }

  const relevant = customSubjects.filter(
    (cs) => cs.course === course && Number(cs.semester) === Number(semester)
  );
  if (relevant.length === 0) return base;

  const mapByCode = new Map(relevant.map((r) => [r.code.toUpperCase(), r]));
  const merged: CurriculumSubject[] = [];

  base.forEach((sub) => {
    const override = mapByCode.get(sub.code.toUpperCase());
    if (override) {
      if (override.disabled) return;
      merged.push({
        ...sub,
        name: override.name || sub.name,
        description: override.description || sub.description,
        branches: override.branches?.length ? override.branches : sub.branches,
        notes: override.notes || sub.notes,
        labType: override.labType || sub.labType,
        labName: override.labName || sub.labName,
      });
    } else {
      merged.push(sub);
    }
  });

  relevant.forEach((cs) => {
    if (!cs.disabled && !base.some((b) => b.code.toUpperCase() === cs.code.toUpperCase())) {
      merged.push({
        name: cs.name,
        code: cs.code,
        description: cs.description,
        branches: cs.branches?.length ? cs.branches : ['Unit 1', 'Unit 2', 'Unit 3'],
        notes: cs.notes,
        labType: cs.labType,
        labName: cs.labName,
      });
    }
  });

  return merged;
}
