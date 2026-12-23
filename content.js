// All the words in the laptop. Change them here, nothing else needs touching.
export const DRAFT = true;            // shows the small "draft" notes while the texts are still placeholders
export const email = 'dgollu@umass.edu';
export const links = { linkedin: 'https://www.linkedin.com/in/derinyagizgollu', unimind: 'https://unimind.consulting', youtube: 'https://www.youtube.com/@boopydoopy09' };
export const CAN = location.protocol.startsWith('http') && !/claude/.test(location.hostname) && (!/^(localhost|127\.)/.test(location.hostname) || /[?&]tv/.test(location.search));   // pages that may not load other sites show a link instead of the player

export const about = `<h2>Hi, I'm Derin.</h2><p>I grew up in Istanbul and I study at UMass Amherst. The major I wanted didn't exist, so I put one together: computer science, psychology, sociology, business and philosophy, all pointed at technology that actually helps people.</p><span class="hand">this is my room. most things in it do something.</span><p>I co-founded UniMind, I make a vlog where my friends and I rate small towns, and I build websites when I should be sleeping.</p>`;

// put the file in the folder "file" and write its name here, the button appears by itself
export const cv = { pdf: '', rows: [['Studying', 'UMass Amherst', 'my own major: computer science, psychology, sociology, business, philosophy'], ['Building', 'UniMind, co-founder', 'rankings and advising that start from the student'], ['Making', 'Town vlog', 'we visit New England towns and give them a score'], ['From', 'Istanbul', 'Turkish and English']] };

export const projects = [{ id: 'unimind', name: 'UniMind', line: 'rankings and advising that start from the student', link: links.unimind, label: 'unimind.consulting', shot: 'tex/p_unimind.webp', body: `<h2>UniMind</h2><p>When I was applying to universities I couldn't trust a ranking without knowing how the number was made. So I built my own in a spreadsheet, with weights for the things I cared about.</p><p>That spreadsheet turned into UniMind, a ranking and advising platform that starts from the student and not from the list.</p>` }];
export const unimind = projects[0].body;

export const vlog = { intro: `<h2>We rate towns.</h2><p>My friends and I pick a New England town, spend a day there and give it a score at the end.</p>`, eps: [{ n: 2, town: 'New Haven, Connecticut', id: 'AMRqObPqzgE' }, { n: 1, town: 'Brattleboro, Vermont', id: 'tbRHDT_qtVk' }] };

export const posts = [{
  id: 'room', title: 'I put my room on the internet', when: 'December 2026', body: `
<p>One night in December I took about forty photos of my dorm room, sent them to an AI and went to sleep. When I woke up there was a room. It was close, but it wasn't mine yet. So that morning I took a hundred more, walked around with a scanner app and wrote the alphabet on a piece of paper.</p>
<p>Everything in here comes from those. The sizes are from the scan. The handwriting is my handwriting, and no letter is the same twice. The tapes in the drawer are the tapes in my drawer. The bear really does wear a mask.</p>
<span class="hand">I still can't explain the bear.</span>
<p>Almost none of it is a photo, though. Every object is a small 3D model written in code. The light was calculated once, slowly, and then painted onto the surfaces, which is why the room can run on a phone. The sun is the real one: if it is four in the afternoon in Amherst, it is four in the afternoon in here, and if it snows there, it snows outside my window.</p>
<p>My roommate Leo is also real. He knows he’s in here. He has class in the morning, so please be quiet after nine.</p>
<p>The idea comes from Felix Rieseberg, whose desk made me want one of my own. Mine is messier.</p>` }];

export const likes = [['Films', 'Parasite, Knives Out, Eternal Sunshine of the Spotless Mind, Before Midnight'], ['Artists', 'Hokusai and Bernini. Water and marble that looks like water.'], ['Cameras', 'Fujifilm X-T30 II, Canonet QL17'], ['Radio', 'WMUA 91.1, the student station. It’s on the boombox.'], ['Team', 'Beşiktaş, unfortunately and forever']];

export const trash = [['sleep schedule.xlsx', 'never opened'], ['essay_final_FINAL_2.docx', 'was not final'], ['untitled folder 14', 'contains untitled folder 15'], ['room before the photos.jpg', 'deleted for everyone’s safety'], ['orange_v1.glb', 'looked like a planet'], ['roommate_v1.glb', 'looked like a pillow with a hoodie']];

export const photos = [['photo0.webp', 'from my window'], ['photo1.webp', 'from my window'], ['photo2.webp', 'from my window'], ['photo3.webp', 'from my window']];
