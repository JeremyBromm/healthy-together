// Plan data. Edit here (or ask Claude) when you swap meals.
window.PLAN = {
  // Week 1 Monday of the rotation. The 2-week cycle repeats from here.
  rotationStart: "2027-01-18",
  homeDate: "2027-01-16",   // back home: inventory + prep weekend
  people: {
    jeremy: { name: "Jeremy", start: 265, goal: 200, cal: 2000, protein: 180, fat: 70, carbs: 160, steps: 10000 },
    renee:  { name: "Renee",  start: 195, goal: 145, cal: 1500, protein: 125, fat: 50, carbs: 135, steps: 8000 }
  },
  window: "11:30 AM – 7:30 PM",

  meals: {
    "Blackstone chicken fajitas": { cook: "Blackstone", j: [720, 60], r: [450, 42, 12], jp: "3 tortillas, shredded cheese, guacamole", rp: "2 tortillas, salsa, Greek yogurt as sour cream",
      ing: [["Chicken breast","1.75 lb","Meat & seafood"],["Bell peppers","3","Produce"],["Onion","1","Produce"],["Flour tortillas (high-protein or low-carb)","1 pack","Bakery"],["Avocado","1","Produce"]] },
    "Grilled steak night: potatoes and green beans": { cook: "Grill (potatoes in the air fryer)", j: [760, 62], r: [430, 42, 10], jp: "8 oz sirloin, 1 cup potatoes", rp: "5 oz chicken breast, 3/4 cup potatoes",
      ing: [["Sirloin steak","8 oz","Meat & seafood"],["Chicken breast","6 oz","Meat & seafood"],["Baby potatoes","1.5 lb","Produce"],["Green beans","1 lb","Produce"],["Garlic","1 head","Produce"]] },
    "Crock-pot turkey meatballs marinara": { cook: "Crock-pot, 4–6 hrs on low", j: [740, 58], r: [470, 38, 14], jp: "1.5 cups pasta + 5 meatballs", rp: "Half pasta, half zucchini noodles + 4 meatballs",
      ing: [["93% lean ground turkey","1.25 lb","Meat & seafood"],["Marinara (low sugar)","1 jar","Pantry"],["Spaghetti","8 oz","Pantry"],["Zucchini","2","Produce"],["Parmesan","1 small wedge","Dairy"],["Breadcrumbs + 1 egg","As needed","Pantry"]] },
    "Crock-pot salsa chicken burrito bowls": { cook: "Crock-pot, 4 hrs on low", j: [720, 58], r: [460, 40, 10], jp: "1 cup rice, beans, cheese", rp: "1/2 cup rice, beans, lots of pico",
      ing: [["Chicken breast","1.5 lb","Meat & seafood"],["Corn","1 bag","Frozen"],["Limes + cilantro","2 + 1 bunch","Produce"],["Shredded Mexican cheese, reduced fat","1 bag","Dairy"]] },
    "Air-fryer chicken parmesan": { cook: "Air fryer", j: [700, 62], r: [450, 45, 12], jp: "Larger cutlet + 1 cup pasta", rp: "Cutlet, light cheese, green beans",
      ing: [["Chicken breast (thin cutlets)","1.5 lb","Meat & seafood"],["Panko","1 box","Pantry"],["Part-skim mozzarella","1 bag","Dairy"],["Marinara (low sugar)","1 jar","Pantry"],["Green beans","1 lb","Produce"]] },
    "Blackstone shrimp tacos with lime slaw": { cook: "Blackstone", j: [650, 48], r: [420, 35, 12], jp: "4 tacos + avocado", rp: "3 tacos, extra slaw",
      ing: [["Shrimp, peeled","1.5 lb","Frozen"],["Corn tortillas","1 pack","Bakery"],["Coleslaw mix","1 bag","Produce"],["Limes","3","Produce"],["Avocado","1","Produce"]] },
    "Lean beef enchilada skillet": { cook: "Blackstone or stovetop", j: [740, 55], r: [470, 38, 14], jp: "Bigger scoop + extra cheese", rp: "Smaller scoop over lettuce",
      ing: [["93% lean ground beef","1.25 lb","Meat & seafood"],["Enchilada sauce","1 can","Pantry"],["Corn tortillas","6","Bakery"],["Zucchini","1","Produce"],["Shredded Mexican cheese, reduced fat","1 bag","Dairy"]] },
    "Crock-pot bolognese with spaghetti squash": { cook: "Crock-pot sauce, squash in the air fryer", j: [680, 55], r: [400, 35, 13], jp: "Squash + 1/2 cup pasta, extra sauce", rp: "All squash, parmesan",
      ing: [["Spaghetti squash","1 large","Produce"],["93% lean ground beef","1 lb","Meat & seafood"],["Marinara (low sugar)","1 jar","Pantry"],["Onion","1","Produce"],["Spaghetti (Jeremy's half cup)","4 oz","Pantry"]] },
    "Crock-pot chicken tortilla soup": { cook: "Crock-pot, 6 hrs on low", j: [600, 50], r: [380, 35, 9], jp: "2 bowls + tortilla strips", rp: "1.5 bowls, a few strips",
      ing: [["Chicken breast","1.5 lb","Meat & seafood"],["Chicken broth, low sodium","2 quarts","Pantry"],["Fire-roasted diced tomatoes","1 can","Pantry"],["Corn","1 bag","Frozen"],["Onion + jalapeño","1 each","Produce"],["Tortilla strips","1 bag","Snacks"]] },
    "Grilled carne asada and chicken bowls": { cook: "Grill", j: [760, 60], r: [450, 42, 10], jp: "Flank steak, 1 cup rice", rp: "Chicken, 1/2 cup rice, peppers",
      ing: [["Flank steak","8 oz","Meat & seafood"],["Chicken breast","6 oz","Meat & seafood"],["Pinto beans","1 can","Pantry"],["Bell peppers","2","Produce"],["Limes","2","Produce"]] },
    "Blackstone chicken sausage, peppers and potatoes": { cook: "Blackstone", j: [700, 45], r: [450, 30, 15], jp: "3 sausages, more potatoes", rp: "2 sausages, more peppers",
      ing: [["Chicken Italian sausage","2 packs","Meat & seafood"],["Bell peppers","3","Produce"],["Onion","1","Produce"],["Baby potatoes","1.5 lb","Produce"]] },
    "Grilled lemon garlic chicken with orzo": { cook: "Grill", j: [690, 58], r: [440, 40, 12], jp: "1 cup orzo, feta", rp: "1/2 cup orzo, extra tomatoes and zucchini",
      ing: [["Chicken breast","1.5 lb","Meat & seafood"],["Lemons","2","Produce"],["Zucchini","2","Produce"],["Garlic","1 head","Produce"]] },
    "Smoker Sunday: pork tenderloin and chicken": { cook: "Smoker, about 2 hrs at 250°F", j: [700, 62], r: [450, 42, 8], jp: "6 oz pork + 3 oz chicken, sweet potato, slaw", rp: "5 oz chicken, half a sweet potato, slaw, sauce on the side",
      ing: [["Pork tenderloin","2 lb","Meat & seafood"],["Chicken breast","1.5 lb","Meat & seafood"],["BBQ rub","As needed","Pantry"],["Sugar-free BBQ sauce","1 bottle","Pantry"],["Sweet potatoes","3","Produce"],["Coleslaw mix","1 bag","Produce"]] },
    "Flex: date night or eat out": { cook: "Night off", j: null, r: null, jp: "Protein + vegetable, skip the bread basket", rp: "Protein + vegetable, share a dessert", ing: [] },
    "Flex: leftovers": { cook: "Reheat", j: null, r: null, jp: "Whatever's left from the week", rp: "Whatever's left from the week", ing: [] }
  },

  // [week][Mon..Sun]
  rotation: [
    ["Blackstone chicken fajitas","Crock-pot turkey meatballs marinara","Crock-pot salsa chicken burrito bowls","Air-fryer chicken parmesan","Grilled steak night: potatoes and green beans","Blackstone shrimp tacos with lime slaw","Crock-pot chicken tortilla soup"],
    ["Lean beef enchilada skillet","Crock-pot bolognese with spaghetti squash","Grilled lemon garlic chicken with orzo","Blackstone chicken sausage, peppers and potatoes","Grilled carne asada and chicken bowls","Flex: date night or eat out","Smoker Sunday: pork tenderloin and chicken"]
  ],

  everyWeek: [
    ["Chicken breast (for lunches)","3 lb","Meat & seafood"],["93% lean ground turkey (for lunches)","1.5 lb","Meat & seafood"],
    ["Rice (or microwave pouches)","As needed","Pantry"],["Black beans","2 cans","Pantry"],["Orzo","As needed","Pantry"],["Cocoa powder + dark chocolate","As needed","Pantry"],
    ["Salsa / pico de gallo","2 tubs","Produce"],["Romaine or salad mix","2 bags","Produce"],["Cucumbers","3","Produce"],["Cherry tomatoes","2 pints","Produce"],["Berries","2 containers","Produce"],
    ["Greek yogurt cups","10","Dairy"],["Plain Greek yogurt (big tub)","1","Dairy"],["Cheese sticks","1 pack","Dairy"],["Half and half","1 pint","Dairy"],["Feta","1 small tub","Dairy"],
    ["Beef jerky","1 bag","Snacks"],["Protein shakes","1 pack","Snacks"],["Popcorn, single bags","1 box","Snacks"]
  ],

  lunches: [
    ["Chicken burrito lunch box", "6 oz chicken, 3/4 cup rice, beans · 550 cal", "4.5 oz chicken, 1/2 cup rice, beans · 400 cal"],
    ["Turkey taco salad", "6 oz turkey, cheese, crushed chips · 520 cal", "4.5 oz turkey, salsa, a few chips · 380 cal"],
    ["Greek chicken bowl", "6 oz chicken, orzo, feta, cucumber · 560 cal", "4.5 oz chicken, extra cucumber & tomato · 390 cal"]
  ],
  snacks: ["Greek yogurt cup · 140 cal, 20 g protein","Jerky + cheese stick · 180 cal","Protein shake · 160 cal, 30 g protein","Popcorn single bag · 100 cal (the chip swap)"],
  desserts: ["Chocolate protein pudding · 160 cal","Berries + vanilla Greek yogurt · 150 cal","Dark chocolate square + strawberries · 130 cal"],

  mobility: [
    ["Cat-cow", "× 10", "On hands and knees. Round your back up, then let it sag. Slow, with your breath."],
    ["Child's pose with side reach", "30 sec each side", "Sit back on your heels, arms long, walk both hands to one side to stretch along your ribs."],
    ["Open-book rotation", "× 8 each side", "Lie on your side, knees bent. Open the top arm across to the floor behind you, eyes follow the hand."],
    ["Half-kneeling hip flexor stretch", "30 sec each side", "One knee down, squeeze that glute, shift forward gently. Front of the hip should stretch, not the low back."],
    ["Figure-4 glute stretch", "30 sec each side", "On your back, ankle over the opposite knee, pull the bottom leg toward you."],
    ["Glute bridge", "× 12", "Feet flat, drive through heels, squeeze glutes at the top for a second."],
    ["Bird dog", "× 8 each side", "Opposite arm and leg reach long. Keep hips level, like balancing a cup on your back."],
    ["Doorway chest stretch", "30 sec", "Forearms on the door frame, step through until the chest and shoulders open up."],
    ["Squat to chair", "× 10", "Sit back to touch the chair, stand tall. Warms up the whole lower body."]
  ],
  roadTips: [
    "Keep the 11:30–7:30 eating window, even on the road.",
    "Protein and vegetables first at every meal; bread and fries are the extras.",
    "One planned treat a day beats grazing all day.",
    "Water before every meal, and a walk after the biggest one."
  ],

  warmup: ["Cat-cow × 8","Open-book rotation × 6 each side","Band pull-aparts × 15","Glute bridge × 10","Bodyweight squat to bench × 8"],
  workouts: {
    A: [
      ["Goblet squat to bench","3 × 10","Dumbbell held at chest. Sit back until you touch the bench, chest up, knees follow toes, push through the whole foot."],
      ["Dumbbell bench press","3 × 10","Squeeze shoulder blades together and down. Elbows about 45° from your sides, lower to chest level."],
      ["Seated cable row","3 × 12","Sit tall, pull elbows back past your ribs, squeeze shoulder blades. Don't lean back."],
      ["Hip thrust","3 × 12","Shoulders on the bench, dumbbell on hips. Chin tucked, ribs down, drive through heels, squeeze glutes 1 second at the top."],
      ["Dead bug","2 × 8 each side","Low back stays pressed into the floor. Move slowly."]
    ],
    B: [
      ["Dumbbell Romanian deadlift","3 × 10","Soft knees. Push hips back like closing a car door with your rear, dumbbells slide down your thighs, back flat."],
      ["High-cable lat pulldown","3 × 12","Chest up, pull the bar to your upper chest by driving elbows down. No swinging."],
      ["Half-kneeling one-arm cable press","3 × 10 each side","Squeeze the glute of the down knee, ribs down, press forward and slightly up."],
      ["Split squat","3 × 8 each leg","Hold the rack for balance. Back knee drops straight down, front heel planted, torso tall."],
      ["Pallof press","2 × 10 each side","Side-on to the cable, press the handle straight out and resist the twist."],
      ["Farmer carry","2 × 40 steps","Heavy dumbbells, shoulders down and back, walk tall."]
    ]
  }
};
