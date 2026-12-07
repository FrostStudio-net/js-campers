// Replace these local, temporary photos with approved originals before launch.
// Generated concept crops are illustrative, not accurate vehicle/specification evidence.
export type Photo = {src:string; alt:string};
const photo=(name:string,alt:string):Photo=>({src:`/images/${name}.webp`,alt});
// Register a client-approved local floor plan here when supplied.
export const approvedFloorPlan: Photo | undefined = undefined;
export const photos={
 homepageHero:photo('js-campers-hero-original','JS Campers Toyota Hilux camper at the foot of a green volcanic mountain'),
 hero:photo('hero-wide','Illustrative Toyota Hilux camper in a broad Icelandic mountain valley'),
 exterior:photo('camper-front','Illustrative white truck camper from the front'),
 exterior2:photo('camper-side','Illustrative truck camper viewed from the side'),
 exterior3:photo('camper-fallback','Illustrative camper in Iceland'),
 interior:photo('interior','Illustrative camper bed and dining area'),
 kitchen:photo('kitchen','Illustrative camper kitchenette'),
 seating:photo('living','Illustrative camper living area'),
 highlands:photo('highlands','Highland landscape'),
 valley:photo('valley','Icelandic valley and waterfall'),
 south:photo('south','Illustrative waterfall in Iceland'),
 west:photo('west','Illustrative Icelandic fjord landscape'),
 water:photo('landscape-fallback','Icelandic scenery'),
};
