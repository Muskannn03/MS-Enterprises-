// To add a real photo: put it in public/images and set image: "/images/name.jpg"
export type Category="Roller"|"Zebra"|"Wooden"|"Venetian"|"Bamboo"|"PVC"|"Vertical"|"Motorised"|"Roman"|"Pleated"|"Panel Track"|"Outdoor"|"Curtain Tracks"|"Skylight"|"Insect Screen"|"Sheer"|"Monsoon";
export type Product={name:string;category:Category;text:string;image?:string};
const categoryImages:Partial<Record<Category,string>>={
  Roller:"/images/roller-blinds.jpg",
  Zebra:"/images/zebra-blinds.jpg",
  Wooden:"/images/wooden-blinds.jpg",
  Venetian:"/images/venetian-blinds.jpg",
  Bamboo:"/images/bamboo-blinds.jpg",
  PVC:"/images/pvc-blinds.jpg",
  Vertical:"/images/vertical-blinds.jpg",
  Motorised:"/images/app-living-rooms.jpg",
  Roman:"/images/roman-blinds.jpg",
  Pleated:"/images/pleated-blinds.jpg",
  "Panel Track":"/images/panel-track-blinds.jpg",
  Outdoor:"/images/app-balconies.jpg",
  "Curtain Tracks":"/images/curtain-tracks.jpg",
  Skylight:"/images/skylight-blinds.jpg",
  "Insect Screen":"/images/insect-screen.jpg",
  Sheer:"/images/sheer-blinds.jpg",
  Monsoon:"/images/monsoon-blinds.jpg",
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
...p("Motorised",[["Motorised Blinds (All Types)","Remote and smart-controlled motorised roller, zebra, wooden, and Venetian blinds."],["Motorised Curtain & Cotton Track","Smooth, quiet motorised tracks for heavy curtains and cotton drapes."]]),
...p("Roman",[["Classic Roman Blinds","Soft-folding fabric blinds that stack neatly into tailored pleats."],["Blackout Roman Blinds","Lined Roman shades for bedrooms and restful living spaces."]]),
...p("Pleated",[["Pleated Blinds","Crisp accordion-folded fabric for compact window recesses."],["Thermal Pleated Blinds","Energy-efficient pleated shading for sunlit rooms."]]),
...p("Panel Track",[["Panel Track Blinds","Wide gliding fabric panels for patio doors and large glazing."],["Room Divider Panel Tracks","Sleek sliding panels for open-plan offices and studios."]]),
...p("Outdoor",[["Outdoor Patio Blinds","Weather-resistant exterior blinds for terraces and sit-outs."],["Exterior Drop Shades","Wind-guided outdoor shading for balconies and cafés."]]),
...p("Curtain Tracks",[["Heavy-Duty Curtain Tracks","Smooth-gliding aluminium tracks for residential and hotel drapes."],["Wave & Ripplefold Systems","Architectural ceiling-mounted tracks for uniform curtain folds."]]),
...p("Skylight",[["Skylight Blinds","Tensioned roof-window blinds to control overhead glare and heat."],["Motorised Skylight Shades","Remote-operated shading for high or angled skylights."]]),
...p("Insect Screen",[["Pleated Insect Screen Blinds","Retractable mesh screens that keep insects out while letting air in."],["Roller Mosquito Screens","Neat roll-up insect protection for windows and doors."]]),
...p("Sheer",[["Sheer Elegance Blinds","Soft, translucent fabric vanes for gentle daylight diffusion."],["Daylight Sheer Shades","Airy, curtain-like shading with clean blind control."]]),
...p("Monsoon",[["Clear PVC Monsoon Blinds","Our speciality — crystal-clear waterproof roll-up blinds built for heavy Mumbai rains, keeping balconies dry while preserving your view."],["Heavy-Duty Monsoon Balcony Blinds","Wind-guided exterior rain blinds engineered for Mumbai balconies, terraces, and verandas."]])];
