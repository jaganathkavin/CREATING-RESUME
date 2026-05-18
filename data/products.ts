export type RoosterProduct = {
  id: number;
  name: string;
  breed: "Aseel" | "Kadaknath" | "Country";
  ageMonths: number;
  weight: string;
  color: string;
  health: string;
  feeding: string;
  price: number;
  offer: string;
  strength: string;
  vaccination: string;
  image: string;
  imageAlt: string;
};


// Edit this file to change rooster names, prices, ages, and image paths.
// Put your real rooster photos inside /public/products and point `image` to them.
export const products: RoosterProduct[] = [
  {
    id: 1,
    name: "Champion Aseel",
    breed: "Aseel",
    ageMonths: 14,
    weight: "4.8 kg",
    color: "Dark red",
    health: "Active, vaccinated, vet-checked",
    feeding: "Corn mix, greens, protein supplement",
    price: 8500,
    offer: "10% off this week",
    strength: "Strong chest, confident stance, premium bloodline",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/34770/haan-crows-mohawk.jpg?cs=srgb&dl=pexels-pixabay-34770.jpg&fm=jpg",
    imageAlt: "Champion Aseel rooster standing proudly"
  },
  {
    id: 2,
    name: "Black Pearl Kadaknath",
    breed: "Kadaknath",
    ageMonths: 11,
    weight: "3.9 kg",
    color: "Jet black",
    health: "Healthy, disease-free, vaccinated",
    feeding: "Millet, grains, mineral mix",
    price: 6200,
    offer: "Combo offer available",
    strength: "Rare breed, hardy body, premium farm care",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/20023474/pexels-photo-20023474.jpeg?cs=srgb&dl=pexels-erika-halasz-1168111-20023474.jpg&fm=jpg",
    imageAlt: "Black Pearl Kadaknath rooster profile photo"
  },
  {
    id: 3,
    name: "Village King",
    breed: "Country",
    ageMonths: 9,
    weight: "3.4 kg",
    color: "Golden brown",
    health: "Energetic, vaccinated, ready for transport",
    feeding: "Local grains, sprouts, clean water schedule",
    price: 4200,
    offer: "Best value pick",
    strength: "Good stamina, active movement, adaptable nature",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/10913529/pexels-photo-10913529.jpeg?cs=srgb&dl=pexels-luis-sousa-166598074-10913529.jpg&fm=jpg",
    imageAlt: "Village King country rooster in golden brown"
  },
  {
    id: 4,
    name: "Royal Red Aseel",
    breed: "Aseel",
    ageMonths: 16,
    weight: "5.1 kg",
    color: "Copper red",
    health: "Premium condition, vaccinated, strong appetite",
    feeding: "Protein-rich grain plan with supplements",
    price: 11000,
    offer: "Includes free care guide",
    strength: "Powerful build, mature, impressive posture",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/15456264/pexels-photo-15456264.jpeg?cs=srgb&dl=pexels-messina-15456264.jpg&fm=jpg",
    imageAlt: "Royal Red Aseel rooster with copper red plumage"
  },
  {
    id: 5,
    name: "Midnight Kadaknath",
    breed: "Kadaknath",
    ageMonths: 15,
    weight: "4.2 kg",
    color: "Glossy black",
    health: "Vet-checked, vaccinated, stress-free transport ready",
    feeding: "Balanced natural feed and herbal support",
    price: 7600,
    offer: "Buy 2 and save",
    strength: "Strong body, healthy feathers, excellent breed quality",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/14654821/pexels-photo-14654821.jpeg?cs=srgb&dl=pexels-raksasok-heng-10957066-14654821.jpg&fm=jpg",
    imageAlt: "Midnight Kadaknath rooster portrait"
  },
  {
    id: 6,
    name: "Farm Pride Country Rooster",
    breed: "Country",
    ageMonths: 13,
    weight: "3.8 kg",
    color: "Rust and cream",
    health: "Healthy, vaccinated, active daily exercise",
    feeding: "Mixed grains, greens, seasonal nutrition",
    price: 5100,
    offer: "Popular family-farm choice",
    strength: "Balanced temperament, strong legs, easy handling",
    vaccination: "Up to date",
    image: "https://images.pexels.com/photos/13607889/pexels-photo-13607889.jpeg?cs=srgb&dl=pexels-jmhcarriger-13607889.jpg&fm=jpg",
    imageAlt: "Farm Pride country rooster against a farm background"
  }

];
