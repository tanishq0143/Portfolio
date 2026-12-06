export type Journey = 1 | 2;
export type TipSide = 'left' | 'right' | 'above' | 'below';
export type Hotspot = { x: number; y: number; w: number; h: number };
export type Step = {
  journey: Journey;
  number: number;
  image: string;
  title: string;
  explanation: string;
  callout?: string;
  hotspot?: Hotspot;
  tipSide?: TipSide;
};

const title = "Ravi's view · Account executive";

export const steps: Step[] = [
  { journey: 1, number: 1, image: '01.png', title, explanation: 'Monday morning. Ravi opens his CRM. He has sold ₹4.4 cr of his ₹6 cr target, with 18 days left.', callout: 'Click Ask Scout to get help finding who to call.', hotspot: { x: 2, y: 358, w: 68, h: 63 }, tipSide: 'right' },
  { journey: 1, number: 2, image: '02.png', title, explanation: 'Scout is a chat inside the CRM. It suggests a first question so Ravi never faces a blank box.', callout: 'Click the suggested question to ask it.', hotspot: { x: 522, y: 254, w: 692, h: 122 }, tipSide: 'below' },
  { journey: 1, number: 3, image: '03.png', title, explanation: 'Scout finds 10 likely buyers and shows why each one is a good bet. The list opens beside the chat.', callout: 'Click the panel to move these prospects into My prospects.', hotspot: { x: 882, y: 124, w: 536, h: 282 }, tipSide: 'left' },
  { journey: 1, number: 4, image: '04.png', title, explanation: 'Scout has researched each prospect and drafted a personal email. Ravi can read and edit every one.', callout: 'Click the highlighted control to ask Scout to change the draft.', hotspot: { x: 803, y: 828, w: 34, h: 34 }, tipSide: 'above' },
  { journey: 1, number: 5, image: '05.png', title, explanation: 'Ravi asked for a change. Scout updated the draft. Nothing is sent until Ravi approves.', callout: 'Click Approve all to send the emails.', hotspot: { x: 1213, y: 805, w: 102, h: 46 }, tipSide: 'above' },
  { journey: 1, number: 6, image: '06.png', title, explanation: 'Two days later. The Prospects page shows a status for every email. Scout flags that Puma has replied.', callout: 'Click the flagged Puma row to see what Scout noticed.', hotspot: { x: 91, y: 468, w: 128, h: 44 }, tipSide: 'right' },
  { journey: 1, number: 7, image: '07.png', title, explanation: 'Scout is still the same chat. It shows a progress card of what it did, and a call with Puma is booked for Thursday.' },
  { journey: 2, number: 1, image: '08.png', title, explanation: 'Thursday. Before the call, Scout gives a one-page brief: who decides, who negotiates price, and what to expect.', callout: 'Click Join call with Scout to start the call.', hotspot: { x: 356, y: 706, w: 181, h: 48 }, tipSide: 'above' },
  { journey: 2, number: 2, image: '09.png', title, explanation: 'On the live call Puma pushes on price. Scout listens and shows Ravi a suggested answer on the side.', callout: 'Click the highlighted suggestion to use it.', hotspot: { x: 1067, y: 484, w: 330, h: 67 }, tipSide: 'left' },
  { journey: 2, number: 3, image: '10.png', title, explanation: 'Ravi holds the price. Puma agrees. Scout notes what was agreed.', callout: 'Click the highlighted button to have Scout prepare the quote.', hotspot: { x: 1067, y: 333, w: 163, h: 44 }, tipSide: 'left' },
  { journey: 2, number: 4, image: '11.png', title, explanation: 'The call has ended. Scout drafts the quote in the same chat. Ravi checks it before it goes out.', callout: 'Click the highlighted button to approve and send the quote.', hotspot: { x: 1231, y: 551, w: 185, h: 44 }, tipSide: 'above' },
  { journey: 2, number: 5, image: '12.png', title, explanation: "Friday. The deal is signed. Ravi's target bar now shows ₹6.24 cr of ₹6 cr. Target hit." },
];

export const journeySteps = (journey: Journey) => steps.filter(step => step.journey === journey);
