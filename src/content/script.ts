// Scene scripts: a small line-based language for dialogue.
//
//   # comment
//   @bg fort_dawn               background (see art/backdrops.ts)
//   @music camp                 music track
//   @fx shake | flash | fade    screen effect
//   @title Chapter 1 | Ravens at Dusk
//   @clear                      remove portraits
//   @left rowan / @right brann  pin a speaker to a side
//   > Narration text.
//   rowan: Line.                speaker by cast id
//   rowan (angry): Line.        with expression
//   haldor [Masked Man]: Line.  override the displayed name
//   ? Prompt for the choice that follows
//   * Spare her :: set yssa_freed; trust clans +2 -> spare
//   * {alive:yssa} Option shown only if the condition holds -> label
//   = label
//   -> label                    jump (-> end finishes the scene)
//   if alive:brann -> label     conditional jump
//   do: join corwin; gold 300   effects (see game/progress.ts applyOp)

export type Step =
  | { t: 'line'; who?: string; expr?: string; name?: string; text: string }
  | { t: 'bg'; id: string }
  | { t: 'music'; id: string }
  | { t: 'fx'; id: string }
  | { t: 'title'; text: string; sub?: string }
  | { t: 'clear' }
  | { t: 'side'; who: string; side: 'L' | 'R' }
  | { t: 'choice'; prompt?: string; options: ChoiceOption[] }
  | { t: 'label'; name: string }
  | { t: 'goto'; label: string; if?: string }
  | { t: 'do'; ops: string };

export interface ChoiceOption {
  label: string;
  ops?: string;
  goto?: string;
  if?: string;
}

// Expression and [Name] may come in either order.
const SPEAKER = /^([a-z][a-z0-9_]*)\s*(?:\(([a-z_]+)\)\s*)?(?:\[([^\]]+)\]\s*)?(?:\(([a-z_]+)\)\s*)?:\s*(.+)$/;

const cache = new Map<string, Step[]>();

export function parseScript(src: string): Step[] {
  const hit = cache.get(src);
  if (hit) return hit;
  const steps: Step[] = [];
  let pendingPrompt: string | undefined;
  let lineNo = 0;
  for (const rawLine of src.split('\n')) {
    lineNo++;
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const fail = (msg: string) => {
      throw new Error(`Script line ${lineNo}: ${msg}\n  ${line}`);
    };
    if (line.startsWith('@')) {
      const [cmd, ...rest] = line.slice(1).split(/\s+/);
      const arg = rest.join(' ');
      if (cmd === 'bg') steps.push({ t: 'bg', id: arg });
      else if (cmd === 'music') steps.push({ t: 'music', id: arg });
      else if (cmd === 'fx') steps.push({ t: 'fx', id: arg });
      else if (cmd === 'clear') steps.push({ t: 'clear' });
      else if (cmd === 'left' || cmd === 'right') steps.push({ t: 'side', who: arg, side: cmd === 'left' ? 'L' : 'R' });
      else if (cmd === 'title') {
        const [text, sub] = arg.split('|').map((x) => x.trim());
        steps.push({ t: 'title', text, sub });
      } else fail(`unknown command @${cmd}`);
      continue;
    }
    if (line.startsWith('>')) {
      steps.push({ t: 'line', text: line.slice(1).trim() });
      continue;
    }
    if (line.startsWith('?')) {
      pendingPrompt = line.slice(1).trim();
      continue;
    }
    if (line.startsWith('*')) {
      let body = line.slice(1).trim();
      let cond: string | undefined;
      const cm = /^\{([^}]+)\}\s*/.exec(body);
      if (cm) {
        cond = cm[1].trim();
        body = body.slice(cm[0].length);
      }
      let goto: string | undefined;
      const arrow = body.lastIndexOf('->');
      if (arrow >= 0) {
        goto = body.slice(arrow + 2).trim();
        body = body.slice(0, arrow).trim();
      }
      let ops: string | undefined;
      const sep = body.indexOf('::');
      if (sep >= 0) {
        ops = body.slice(sep + 2).trim();
        body = body.slice(0, sep).trim();
      }
      const opt: ChoiceOption = { label: body, ops, goto, if: cond };
      const last = steps[steps.length - 1];
      if (last?.t === 'choice' && pendingPrompt === undefined) last.options.push(opt);
      else {
        steps.push({ t: 'choice', prompt: pendingPrompt, options: [opt] });
        pendingPrompt = undefined;
      }
      continue;
    }
    if (pendingPrompt !== undefined) {
      // A prompt not followed by options is just narration.
      steps.push({ t: 'line', text: pendingPrompt });
      pendingPrompt = undefined;
    }
    if (line.startsWith('=')) {
      steps.push({ t: 'label', name: line.slice(1).trim() });
      continue;
    }
    if (line.startsWith('->')) {
      steps.push({ t: 'goto', label: line.slice(2).trim() });
      continue;
    }
    if (line.startsWith('if ')) {
      const arrow = line.lastIndexOf('->');
      if (arrow < 0) fail('if without ->');
      steps.push({ t: 'goto', if: line.slice(3, arrow).trim(), label: line.slice(arrow + 2).trim() });
      continue;
    }
    if (line.startsWith('do:')) {
      steps.push({ t: 'do', ops: line.slice(3).trim() });
      continue;
    }
    const m = SPEAKER.exec(line);
    if (m) {
      steps.push({ t: 'line', who: m[1], expr: m[2] ?? m[4], name: m[3], text: m[5].trim() });
      continue;
    }
    fail('unrecognised line');
  }
  if (pendingPrompt !== undefined) steps.push({ t: 'line', text: pendingPrompt });
  cache.set(src, steps);
  return steps;
}

export function labelIndex(steps: Step[], name: string): number {
  if (name === 'end') return steps.length;
  const i = steps.findIndex((s) => s.t === 'label' && s.name === name);
  if (i < 0) throw new Error(`Unknown label "${name}"`);
  return i;
}
