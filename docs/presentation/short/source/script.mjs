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

// the demo after the slides, stop by stop: who, what to click, and one sentence to say
export const READY = [
  'Laptop: Chrome, full screen, the site open on its first screen: snadishah.github.io/paknet-live. No internet? Double-click paknet/dist/index.html.',
  'Packet Tracer: open PAKNET.pkt two minutes early, so that all lights are green. Open PC Karachi → Desktop → Command Prompt, and router Multan → CLI (type enable). Leave both windows open.',
  'Notifications off, charger in. Whoever speaks also holds the mouse.'
];
export const WALK = [
  { who: 1, time: '0:40', title: 'Start, and the map', do: 'On the last slide, give the class ten seconds to scan the code. Then switch to Chrome and press **Start**: the Earth turns and flies to Pakistan. Point at the cities, the cables, the satellite, and the sea cables to Marseille and Singapore.', say: 'Every line is a real cable with its real length. You can follow along on your phone.' },
  { who: 1, time: '0:45', title: 'Send a ping', do: 'Open the first button of the bar (**Ping**) to show what you can send: a web page, an email, a phone call. Keep **Ping from Office PC to Lahore PC** and press **Send**. Watch the two speech bubbles.', say: 'Lahore answered in about 18 milliseconds. That is the real distance across Pakistan.' },
  { who: 2, time: '1:00', title: 'Open a packet', do: 'Press **Send** again and click a moving packet (or **See the packets**, then a line). Open the layers: Ethernet, IP, ICMP. Click a line inside: its bytes light up below. Then **Packets** → **Arrows**, and **Easy words**.', say: 'A packet is an envelope inside an envelope. These are the real bytes: Wireshark can open them.' },
  { who: 2, time: '1:00', title: 'Go inside Karachi', do: 'Close the panel. Click **Karachi**: the data centre, the internet exchange, the sea cable station. Click **Office**. Click **Office PC** → **Console** → **ipconfig**. Then click **New laptop** → **Get an address (DHCP)**.', say: 'Each computer has its own IP and MAC address. The new laptop has none, so it asks, and DHCP gives it one.' },
  { who: 3, time: '1:00', title: 'Cut a cable', do: 'Click **Pakistan** at the top. Choose **Traceroute** and press **Send**: the answer lists the routers, Karachi, Hyderabad, Sukkur, Multan, Lahore. Ask the class which way it will take if a cable breaks. Click the **Multan–Lahore** cable → **Cut this cable**. Wait two seconds, then press **Send** again: now it goes through **Faisalabad**. Then click the cable → **Repair it**.', say: 'Nobody told the routers. They told each other and found the new way themselves. This is OSPF.' },
  { who: 3, time: '1:30', title: 'The same in Cisco Packet Tracer', do: 'Switch to Packet Tracer and show the nine cities. In PC Karachi: **tracert 198.18.2.10**: the same routers. In router Multan: **configure terminal**, **interface gigabitEthernet 2/0**, **shutdown**, **end**. Wait 10 seconds, then **tracert** again: through Faisalabad. Repair it with **no shutdown**.', say: 'Cisco’s routers chose the same ways as ours: all 156 routes are the same.' },
  { who: 1, time: '1:00', title: 'A true story: Pakistan and YouTube', do: 'Back in PAKNET, press **Scenarios** and show the list: 51 short scenarios in 6 chapters, like our course book. Open **Pakistan takes down YouTube, 2008** and press **Next** three times. Then the cross to leave.', say: 'In 2008 one wrong message from Pakistan sent all of YouTube’s visitors to Pakistan, because the most exact address wins.' },
  { who: 1, time: '0:15', title: 'The end', do: 'Click **About**: what is real and what is made simpler. Then thank ma’am and ask for questions.', say: 'Everything you saw is on the site. Try it on your phone. Thank you!' }
];
export const SHORTER = 'Only 4 minutes? Do stops 1, 2, 3, 5 and 6, and leave out the Arrows, Easy words and DHCP.';
export const ASKED = [
  ['Is this a real network?', 'It is a simulation, but the packets are real. Wireshark can open them.'],
  ['How do you know it is right?', 'We built the same cities in Cisco Packet Tracer, and the routes came out the same.'],
  ['How do the routers find a new way?', 'They tell each other that a cable is gone, and each one works out the shortest way again.'],
  ['Why is the time almost the same after the cut?', 'The way through Faisalabad is only a little longer than the cable we cut.'],
  ['What did you build it with?', 'JavaScript in the browser. The network itself is our own code.'],
  ['What is OSPF?', 'The way routers tell each other about their cables, so that each one can work out the shortest way.'],
  ['Why does Packet Tracer say 0 ms?', 'Packet Tracer does not know how long the cables are. PAKNET does, so its times are real.']
];
