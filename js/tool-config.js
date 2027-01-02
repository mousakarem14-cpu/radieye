/* RadiEye tool configuration. Static teaching maps and UI configuration only.
   Kept separate from tool behaviour so the data can be reviewed without touching renderers. */
(function (root) {
  "use strict";
  root.RadiEyeToolConfig = {
  VIEW: {
    pa: [0, 0], lat: [90, 0], axial: [0, 12], shoulderap: [15, 0], obl: [45, 0],
    wristpa: [0, 0], lumbarap: [0, 0], abdoerect: [0, 0], ap: [0, 0], kneeap: [0, 0],
    apankle: [0, 0], elbowap: [0, 0], latlumbar: [90, 0], clavap: [0, 0], kneelat: [90, 0]
  },
  REGION: {
    chest: ["pa", "lat"], cspine: ["axial"], shoulder: ["shoulderap"], clavicle: ["clavap"],
    elbow: ["elbowap"], wrist: ["wristpa"], hand: ["obl"], lumbar: ["lumbarap", "latlumbar"],
    abdomen: ["abdoerect"], pelvis: ["ap"], knee: ["kneeap", "kneelat"], ankle: ["apankle"]
  },
  FRAME: {
    pa: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    lat: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    obl: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    axial: { names: ["spine_cervical"], pad: 1.0 },
    shoulderap: { names: ["scapula_l", "humerus_l"], pad: 0.95 },
    clavap: { names: ["clavicle_l", "scapula_l"], pad: 0.95 },
    elbowap: { names: ["forearm_l", "humerus_l"], pad: 0.95 },
    wristpa: { names: ["hand_l", "forearm_l"], pad: 0.8 },
    lumbarap: { names: ["spine_lumbar"], pad: 0.95 },
    latlumbar: { names: ["spine_lumbar"], pad: 0.95 },
    abdoerect: { names: ["abdominal_muscles", "liver"], pad: 0.9 },
    ap: { names: ["pelvis"], pad: 0.95 },
    kneeap: { names: ["patella_l"], pad: 1.0 },
    kneelat: { names: ["patella_l"], pad: 1.0 },
    apankle: { names: ["foot_l", "lower_leg_l"], pad: 0.85 }
  },
  PARTS: [
    [/^(ribs|lung|chest_muscles|intercostals|breast)_/, ["chest"]],
    [/^(sternum|heart|spine_thoracic|thymus|esophagus|trachea|bronchi|pulmonary_vessels|vena_cava_superior|arteries_thorax|veins_thorax)$/, ["chest"]],
    [/^(spine_cervical|spinal_cord|cranial_nerves|larynx|pharynx)$/, ["cspine"]],
    [/^neck_muscles_/, ["cspine"]],
    [/^(skull|mandible|teeth|brain|brainstem|cerebellum|pituitary|salivary_glands|tongue|eye_l|eye_r)$/, []],
    [/^(scapula|rotator_cuff|deltoid|shoulder_muscles|humerus)_/, ["shoulder"]],
    [/^clavicle_/, ["clavicle"]],
    [/^upper_arm_muscles_/, ["elbow"]],
    [/^forearm_/, ["elbow", "wrist"]],
    [/^hand_/, ["hand", "wrist"]],
    [/^(spine_lumbar|abdominal_muscles)$/, ["lumbar"]],
    [/^(back_muscles|iliopsoas)_/, ["lumbar"]],
    [/^(liver|stomach|colon|small_intestine|pancreas|spleen|gallbladder|appendix)$/, ["abdomen"]],
    [/^(kidney|ureter|adrenal)_/, ["abdomen"]],
    [/^(aorta|vena_cava_inferior|arteries_abdomen|veins_abdomen)$/, ["abdomen"]],
    [/^(pelvis|bladder|uterus|prostate|reproductive|vagina|fallopian_tubes|pelvic_floor)$/, ["pelvis"]],
    [/^(gluteal|ovary)_/, ["pelvis"]],
    [/^(femur|patella|quadriceps|hamstrings)_/, ["knee"]],
    [/^(lower_leg|calf|shin_muscles)_/, ["knee", "ankle"]],
    [/^foot_/, ["ankle"]]
  ],
  LAYERS: [["skin", "Skin"], ["muscles", "Muscles"], ["skeleton", "Bones"], ["organs", "Organs"], ["vessels", "Vessels"]],
  MODS: [
    ["xray", "X-ray", "Bone and air weighted: what a plain film shows."],
    ["ct", "CT", "Bone weighted hard, soft tissue flattened to grey: a CT window."],
    ["mri", "MRI", "Soft tissue weighted, bone dark: a T1-like window."]
  ],
  ORGAN_MESH: {
    abdominal_muscles: ["abdominal_muscles"], adrenal: ["adrenal_l", "adrenal_r"], aorta: ["aorta"],
    appendix: ["appendix"], back_muscles: ["back_muscles_l", "back_muscles_r"], bladder: ["bladder"],
    bowel: ["colon", "small_intestine"], brain: ["brain"], calf: ["calf_l", "calf_r"],
    carotid: ["carotid_l", "carotid_r"], cerebellum: ["cerebellum"], cervical_spine: ["spine_cervical"],
    clavicle: ["clavicle_l", "clavicle_r"], coronary_arteries: ["coronary_arteries"],
    deltoid: ["deltoid_l", "deltoid_r"], diaphragm: ["diaphragm"], esophagus: ["esophagus"],
    femur: ["femur_l", "femur_r"], forearm: ["forearm_l", "forearm_r"],
    forearm_muscles: ["forearm_muscles_l", "forearm_muscles_r"], gallbladder: ["gallbladder"],
    gluteal: ["gluteal_l", "gluteal_r"], hamstrings: ["hamstrings_l", "hamstrings_r"],
    hand_bones: ["hand_l", "hand_r"], heart: ["heart"], humerus: ["humerus_l", "humerus_r"],
    kidneys: ["kidney_l", "kidney_r"], knee_leg: ["patella_l", "patella_r", "lower_leg_l", "lower_leg_r"],
    liver: ["liver"], lumbar_spine: ["spine_lumbar"], lungs: ["lung_l", "lung_r", "bronchi"],
    mandible: ["mandible"], pancreas: ["pancreas"], pectorals: ["chest_muscles_l", "chest_muscles_r"],
    pelvis: ["pelvis"], pulmonary_vessels: ["pulmonary_vessels"], quadriceps: ["quadriceps_l", "quadriceps_r"],
    ribs_sternum: ["ribs_l", "ribs_r", "sternum"], rotator_cuff: ["rotator_cuff_l", "rotator_cuff_r"],
    scapula: ["scapula_l", "scapula_r"], skull: ["skull"], spinal_cord: ["spinal_cord"], spleen: ["spleen"],
    stomach: ["stomach"], thoracic_spine: ["spine_thoracic"], thyroid: [], trachea: ["trachea"],
    trapezius: ["trapezius_l", "trapezius_r"],
    upper_arm_muscles: ["upper_arm_muscles_l", "upper_arm_muscles_r"],
    vena_cava: ["vena_cava_inferior", "vena_cava_superior"]
  },
  MOD_ORDER: ["X-ray", "CT", "MRI", "US", "Contrast"],
  DISSECT: [
    ["Skin and surface", { skin: .1, muscles: 0, skeleton: 0, organs: 0, vessels: 0 }],
    ["Muscles", { skin: 0, muscles: 1, skeleton: 0, organs: 0, vessels: 0 }],
    ["Muscles and organs", { skin: 0, muscles: .35, skeleton: 0, organs: 1, vessels: 0 }],
    ["Organs and vessels", { skin: 0, muscles: 0, skeleton: 0, organs: 1, vessels: 1 }],
    ["Bones", { skin: 0, muscles: 0, skeleton: 1, organs: 0, vessels: 0 }],
    ["Everything", { skin: .1, muscles: 1, skeleton: 1, organs: 1, vessels: 1 }]
  ],
  TOPIC_REGION: {
    chest: ["lung_l", "lung_r", "ribs_l", "ribs_r", "heart", "sternum"],
    spine: ["spine_cervical", "spine_thoracic", "spine_lumbar"],
    abdomen: ["liver", "stomach", "colon", "small_intestine", "kidney_l", "kidney_r", "pancreas", "spleen"],
    skull: ["skull", "mandible"]
  },
  JOINT_MESH: {
    neck: ["spine_cervical"], back: ["spine_lumbar"],
    shoulder: ["humerus_l", "humerus_r", "scapula_l", "scapula_r", "clavicle_l", "clavicle_r"],
    elbow: ["humerus_l", "humerus_r", "forearm_l", "forearm_r"],
    wrist: ["hand_l", "hand_r", "forearm_l", "forearm_r"],
    hip: ["pelvis", "femur_l", "femur_r"], knee: ["patella_l", "patella_r", "femur_l", "femur_r", "lower_leg_l", "lower_leg_r"],
    ankle: ["foot_l", "foot_r", "lower_leg_l", "lower_leg_r"]
  },
  LAB_MODES: [
    ["move", "Move", "ic-move"], ["pose", "Pose", "ic-poses"], ["condition", "Condition", "ic-condition"],
    ["movement", "Movement", "ic-positioning"], ["physiology", "Physiology", "ic-physiology"], ["lessons", "Lessons", "ic-bone"]
  ],
  LAB_BONES: [
    ["Skull", ["skull", "mandible"]], ["Spine", ["spine_cervical", "spine_thoracic", "spine_lumbar"]],
    ["Ribs", ["ribs_l", "ribs_r", "sternum"]], ["Pelvis", ["pelvis"]],
    ["Upper limb", ["humerus_l", "humerus_r", "scapula_l", "scapula_r", "forearm_l", "forearm_r", "hand_l", "hand_r"]],
    ["Lower limb", ["femur_l", "femur_r", "patella_l", "patella_r", "lower_leg_l", "lower_leg_r", "foot_l", "foot_r"]]
  ],
  FDI_UP: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  FDI_LO: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
  FDI_QUAD: { 1: "upper right", 2: "upper left", 3: "lower left", 4: "lower right" },
  FDI_POS: { 1: "central incisor", 2: "lateral incisor", 3: "canine", 4: "first premolar",
    5: "second premolar", 6: "first molar", 7: "second molar", 8: "third molar" }
  };
})(window);
