// To add a real photo: put it in public/images and set image: "/images/name.jpg"
export type Category="Roller"|"Zebra"|"Wooden"|"Venetian"|"Bamboo"|"PVC"|"Vertical"|"Motorised";
export type Product={name:string;category:Category;text:string;image?:string};
const categoryImages:Record<Category,string>={
  Roller:"/images/roller-blinds.jpg",
  Zebra:"/images/zebra-blinds.jpg",
  Wooden:"/images/wooden-blinds.jpg",
  Venetian:"/images/venetian-blinds.jpg",
  Bamboo:"/images/bamboo-blinds.jpg",
  PVC:"/images/pvc-blinds.jpg",
  Vertical:"/images/vertical-blinds.jpg",
  Motorised:"/images/app-living-rooms.jpg",
};
const p=(category:Category,list:[string,string][]):Product[]=>list.map(([name,text])=>({category,name,text,image:categoryImages[category]}));
export const products:Product[]=[
...p("Roller",[["Translucent Roller Blinds","Soft, diffused daylight with daytime privacy."],["Blackout Fabric Roller Blinds","Dense fabric to darken bedrooms and media rooms."],["Commercial Roller Blinds","Practical shading for offices and business premises."],["Plain Roller Blinds","A clean, solid finish that suits most interiors."],["Window Roller Blinds","Compact blinds that roll neatly above the window."],["Plain White Roller Blinds","A crisp white look for bright, simple rooms."],["Honeycomb Blinds","Cellular pleated blinds for thermal insulation and modern windows."]]),
...p("Zebra",[["Roller Zebra Blinds","Alternating sheer and solid bands to tune the light."],["Plain Zebra Roller Blinds","Understated stripes for a calm, modern window."],["Brown Window Zebra Roller Blinds","Warm brown bands that pair well with wood."],["Triple Set Blinds","Three-layer sheer and fabric vane blinds for soft, diffused light."]]),
...p("Wooden",[["Horizontal Wooden Roller Blinds","Natural wood character in a horizontal design."],["Wooden Shutter Blinds","Shutter styling with adjustable light."]]),
...p("Venetian",[["Wooden Venetian Blinds","Tilting wooden slats for warmth and control."],["Exterior Venetian Blinds","Outside-mounted slats that shade before heat enters."],["Brown Aluminium Venetian Blinds","Slim aluminium slats in a rich brown."]]),
...p("Vertical",[["PVC Vertical Blinds","Easy-wipe vanes for wide windows."],["Yellow Vertical Roller Blinds","A cheerful accent for plain walls."],["Window Roller Vertical Blinds","Vertical shading made for window openings."],["Vertical Blinds","A tidy choice for large glazing and doors."]]),
...p("Bamboo",[["Bamboo Roller Blinds","Woven bamboo with a natural, filtered glow."],["Bamboo Roll-Up Window Blinds","Simple roll-up shading for windows."],["Decorative Bamboo Roll-Up Blinds","Textured bamboo as a design feature."],["Bamboo Roll-Up Blinds","Classic roll-up blinds for verandas and rooms."],["Monsoon Balcony Blinds","Balcony screening for the rainy season."]]),
...p("PVC",[["PVC Horizontal Blinds","Low-maintenance slats for busy rooms."],["Industrial PVC Blinds","Hard-wearing shading for work areas."],["Window Venetian Blinds","Adjustable slats for everyday windows."],["PVC Chik Blinds","Woven PVC chik-style blinds for balconies, verandas, and doorways."]]),
...p("Motorised",[["Motorised Blinds (All Types)","Remote and smart-controlled motorised roller, zebra, wooden, and Venetian blinds."],["Motorised Curtain & Cotton Track","Smooth, quiet motorised tracks for heavy curtains and cotton drapes."]])];
