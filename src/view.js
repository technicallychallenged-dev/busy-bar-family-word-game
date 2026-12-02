import { animationElements } from './animation.js';
// Fixed element IDs avoid growing display state. Secret text is sent to one side only.
function label(id, display, text, y, font = 'small', color = '#FFFFFFFF') {
  return { id, type: 'text', display, text: text || ' ', font, color,
    x: display === 'front' ? 36 : 80, y, align: 'center' };
}
export function frame(model) {
  const { game: s, setup, field, duration, category, skipPenalty = 1, wordSide } = model;
  const scoreSide = wordSide === 'back' ? 'front' : 'back';
  let title, detail, word = '', hint = '';
  if (model.animation) {
    title = ''; detail = '';
  } else if (setup) {
    title = ['TIME ' + duration + 's', category.replace(/_/g, ' ').slice(0, 13).toUpperCase(), 'SKIP ' + (skipPenalty ? '-1' : 'FREE')][field];
    detail = 'OK>NEXT START'; word = 'FAMILY RELAY'; hint = 'Wheel changes / Start plays';
  } else if (s.reset) {
    title = 'RESET GAME?'; detail = 'OK:YES BACK:NO'; word = 'RESET?'; hint = 'Timer runs! OK yes / Back no';
  } else if (s.phase === 'playing') {
    title = 'T' + (s.team + 1) + ' ' + s.remaining + 's R' + s.round;
    detail = '1:' + s.scores[0] + ' 2:' + s.scores[1]; word = s.word.toUpperCase(); hint = 'OK +1 / Back skip';
  } else if (s.phase === 'countdown') {
    title = 'READY ' + s.remaining; detail = 'TEAM ' + (s.team + 1); word = String(s.remaining); hint = 'Get ready!';
  } else if (s.phase === 'finished') {
    title = s.scores[0] === s.scores[1] ? 'TIE GAME!' : 'TEAM ' + (s.scores[0] > s.scores[1] ? 1 : 2) + ' WINS';
    detail = '1:' + s.scores[0] + ' 2:' + s.scores[1]; word = 'WELL PLAYED'; hint = 'Back: new game';
  } else {
    title = 'PASS T' + (s.team + 1) + ' R' + s.round; detail = 'START:READY'; word = 'TEAM ' + (s.team + 1); hint = 'Pass the bar / press Start';
  }
  const frontWord = wordSide === 'front';
  return [
    label('score-title', scoreSide, title, scoreSide === 'front' ? 3 : 26),
    label('score-detail', scoreSide, detail, scoreSide === 'front' ? 12 : 48),
    label('secret-word', wordSide, word, frontWord ? 8 : 34, frontWord ? 'small' : 'bold'),
    label('secret-hint', wordSide, frontWord ? ' ' : hint, frontWord ? -30 : 62)
  ].concat(animationElements(model.animation));
}
