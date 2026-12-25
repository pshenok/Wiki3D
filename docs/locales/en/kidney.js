const anatomy={source:'OpenStax · Anatomy and Physiology 2e, 25.3',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney'}
export const articles={
  cortex:{
    name:'Renal cortex',subtitle:'The outer region',
    body:'The speckled band follows the curved outline of the kidney. It lies just inside a protective capsule. Look for rows of speckles between the darker wedges. They mark extensions of the cortex called renal columns.\n\nThis region contains the renal corpuscles, where blood filtration begins. They are microscopic. The speckles stand in for the grainy appearance of the tissue.',
    ...anatomy,related:['medulla','vessels']
  },
  medulla:{
    name:'Renal medulla',subtitle:'Pyramids beneath the cortex',
    body:'The striped wedges are sections through renal pyramids. Each has a broad base near the cortex and a tip pointing toward a small collecting cup.\n\nThe stripes suggest the arrangement of tubules and collecting ducts. Follow the yellow dots. They show urine flowing toward the tips of the pyramids and into the cream-colored cups.',
    ...anatomy,related:['pelvis','cortex']
  },
  pelvis:{
    name:'Renal pelvis',subtitle:'Where the collecting cups meet',
    body:'Follow the brown arrow from the cup at the upper left to the yellow tube at the lower right. The small cups, called calyces, join to form larger branches.\n\nThese branches empty into the renal pelvis. Its funnel shape leads to the ureter, the tube that carries urine away from the kidney.',
    ...anatomy,related:['ureter','medulla']
  },
  ureter:{
    name:'Ureter',subtitle:'A muscular path to the bladder',
    body:'Look between the blue arrows. The muscular wall of the ureter squeezes inward here. Press Step to follow the squeeze as it pushes a small amount of urine, shown in yellow, toward the bladder.\n\nThis enlarged cutaway shows a short stretch of the tube that leads from the renal pelvis to the bladder. Typically each kidney has its own ureter.',
    source:'Cleveland Clinic · Ureters',url:'https://my.clevelandclinic.org/health/body/ureters',related:['pelvis','vessels']
  },
  vessels:{
    name:'Renal vessels',subtitle:'Blood entering and leaving',
    body:'Follow the white arrow on the red renal artery into the kidney. Watch the dots on two smaller vessels move in opposite directions. Blood arriving here reaches microscopic filtering units called nephrons.\n\nThe kidney removes wastes and adjusts how much water stays in the blood. The arrow on the blue renal vein shows blood leaving the kidney. Urine travels through a separate tube.',
    source:'NIDDK · Your Kidneys & How They Work',url:'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work',related:['cortex','ureter']
  }
}
