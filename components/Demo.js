import FactsToggle from "./FactsToggle";
import { Claims } from "./Claims";
const claims = [
  { type: "fact", text: "A news agency reported a deafening sound over Jodhpur on 17 December 2012." },
  { type: "witness", text: "Some residents said it felt like a massive explosion." },
  { type: "theory", text: "A military jet may have broken the sound barrier nearby." },
  { type: "speculation", text: "It was a sign that the world was about to end." },
];
export default function Demo() {
  return <div className="demo"><FactsToggle total={4} facts={1} /><Claims claims={claims} start={1} /></div>;
}
