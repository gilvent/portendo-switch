// Everything the game says about him, in one place: the stations of the line, what each mechanism tells, and how to
// reach him. Scenes read from here; the one-page version is built from here too.
export const PERSON = {
  name: 'Alvaro L.', trade: 'Web Frontend Developer',
  links: [
    { label: 'Email', href: 'mailto:alvarolukmanto@gmail.com', text: 'alvarolukmanto@gmail.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/alvaro-lukmanto', text: 'in/alvaro-lukmanto' },
    { label: 'GitHub', href: 'https://github.com/gilvent', text: 'github.com/gilvent' },
    { label: 'Twitter', href: 'https://twitter.com/alfonsiusalvaro', text: '@alfonsiusalvaro' }
  ]
};
export type StationId = 'blibli' | 'moperty' | 'home';
export type Station = { id: StationId; name: string; color: string; role: string; line: string; pin?: string; url?: string; jingle: number[] };
// The line runs in this order and loops. The terminus is home.
export const LINE: Station[] = [
  { id: 'blibli', name: 'Blibli.com', color: '#0092da', role: 'Front-end Developer, Customer Experience', line: 'Indonesia’s big online store. I built its product pages.', pin: 'Indonesia’s big online store. I worked here as a front-end developer.', url: 'https://blibli.com', jingle: [659, 784, 988] },
  { id: 'moperty', name: 'Moperty', color: '#3f51b5', role: 'My own product, start to finish', line: 'Homes for sale and rent around my hometown.', pin: 'Homes for sale and for rent around my hometown. My own product.', url: 'https://moperty.id', jingle: [587, 740, 880] },
  { id: 'home', name: 'Alvaro L.', color: '#35b58a', role: 'Terminus', line: 'End of the line. Thanks for riding.', jingle: [784, 988, 1175] }
];
// The ticket's rows: how many stars there are to win at each place. The count is all the ticket says about them.
export const ROWS: { id: 'line' | StationId; label: string; stars: number }[] = [
  { id: 'line', label: 'Line', stars: 2 },
  { id: 'blibli', label: 'Blibli.com', stars: 6 },
  { id: 'moperty', label: 'Moperty', stars: 5 }
];
// The ad panel's three intro lines, which cycle by themselves on the first ride.
export const HELLO = ['Hi, I’m Alvaro.', 'I build websites.', 'Mind the pull. Grab a strap.'];
