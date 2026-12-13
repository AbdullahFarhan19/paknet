// speaker 1, 2 and 3, as on the first slide
export const NAMES = ['Syed Muhammad Nadey Ali', 'Maarij Moeen', 'Abdullah Farhan'], SHORT = ['Nadey', 'Maarij', 'Abdullah'];

// [slide, speaker, what to say]: simple words, about 2 minutes in all
export const SAY = [
  ['title', 1, 'Assalam-o-alaikum. I am Nadey, and with me are Maarij and Abdullah. Our project is PAKNET: Pakistan’s internet, rebuilt packet by packet.'],
  ['map', 1, 'In class we learn how the internet works, but we never see it. So we built it as a map. PAKNET has twelve cities, sixteen routers and twenty-four long cables. You choose two computers and send something: a ping, a web page, an email or a phone call. Then you watch every packet travel across Pakistan.'],
  ['zoom', 2, 'You can also zoom in. From the whole Earth with its sea cables, to Pakistan, to Karachi, and into one office with its computers. And when you click a packet, it opens, like an envelope inside an envelope. So you can see what is inside. There are also fifty-one short scenarios that explain the topics of our course, step by step.'],
  ['cut', 3, 'PAKNET works like the real internet. If we cut a cable, the routers find a new way by themselves, in a fraction of a second. We also built part of our network in Cisco Packet Tracer, and Cisco’s routers chose the same ways as ours.'],
  ['end', 3, 'PAKNET runs in any browser, so you can try it with this code. Now we will show it to you live. Thank you!']
];
export const words = t => t.replace(/\(click\)/g, '').trim().split(/\s+/).length;

// a short plan for the demo after the slides, and simple answers if ma'am asks
export const DEMO = [
  [1, 'Press Start. The bar already says Ping from Office PC to Lahore PC, so press Send and let the packets travel to Lahore.'],
  [2, 'Press Send again and click a moving packet to open it. Close it. Then click Karachi, and then Office, to zoom in.'],
  [3, 'Click Pakistan at the top left. Click the cable from Multan to Lahore, then Cut this cable. Press Send again: the packets now go through Faisalabad.']
];
export const ASKED = [
  ['Is this a real network?', 'It is a simulation, but the packets are real. Wireshark can open them.'],
  ['How do you know it is right?', 'We built the same cities in Cisco Packet Tracer, and the routes came out the same.'],
  ['How do the routers find a new way?', 'They tell each other that a cable is gone, and each one works out the shortest way again.'],
  ['Why is the time almost the same after the cut?', 'The way through Faisalabad is only a little longer than the cable we cut.'],
  ['What did you build it with?', 'JavaScript in the browser. The network itself is our own code.']
];
