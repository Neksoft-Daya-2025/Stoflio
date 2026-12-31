import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import { parse, converter, formatRgb } from 'culori';

const rgb = converter('rgb');
const literalColor = value => {
    if (/var\(|calc\(|color-mix\(/.test(value)) return undefined;
    try { return parse(value); } catch { return undefined; }
};
const channelName = name => `--compat-rgb${name.slice(1)}`;
const channels = color => {
    const c = rgb(literalColor(color));
    return c ? [c.r, c.g, c.b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(', ') : null;
};

export function compatibleColors(css) {
    const root = postcss.parse(css);
    root.walkDecls(decl => {
        const parsed = valueParser(decl.value);
        parsed.walk(node => {
            if (node.type === 'function' && ['oklch', 'oklab', 'lab', 'lch'].includes(node.value)) {
                const color = literalColor(valueParser.stringify(node));
                if (color) { node.type = 'word'; node.value = formatRgb(color); delete node.nodes; }
            }
        });
        decl.value = parsed.toString();
        if (decl.prop.startsWith('--') && !decl.prop.startsWith('--compat-')) {
            const literal = channels(decl.value);
            const alias = /^var\((--[\w-]+)\)$/.exec(decl.value);
            if (literal || alias) decl.cloneAfter({prop:channelName(decl.prop), value:literal || `var(${channelName(alias[1])})`});
        }
    });
    root.walkDecls(decl => {
        if (!decl.value.includes('color-mix(')) return;
        const parsed = valueParser(decl.value);
        let changed = false;
        parsed.walk(node => {
            if (node.type !== 'function' || node.value !== 'color-mix') return;
            const args = [[]];
            for (const part of node.nodes) {
                if (part.type === 'div' && part.value === ',') args.push([]);
                else args[args.length - 1].push(part);
            }
            if (args.length !== 3) return;
            const first = valueParser.stringify(args[1]).trim();
            const last = valueParser.stringify(args[2]).trim();
            const match = /^(var\((--[\w-]+)\)|[\w#().,\s-]+?)\s*([\d.]+)%$/.exec(first);
            if (last !== 'transparent' || !match) return;
            const c = match[2] ? `var(${channelName(match[2])})` : channels(match[1]);
            if (!c) return;
            node.type = 'word'; node.value = `rgba(${c}, ${Number(match[3]) / 100})`; delete node.nodes;
            changed = true;
        });
        // Transparent mixes have the same sRGB colour and alpha in both engines.
        if (changed) decl.value = parsed.toString();
    });
    // Tailwind wraps opacity rules in a positive feature query. Older engines
    // need the fallback in the opposite query, where they can actually reach it.
    const guarded = [];
    root.walkAtRules('supports', rule => {
        if (/^\(color:\s*color-mix\(/.test(rule.params)) guarded.push(rule);
    });
    for (const rule of guarded) {
        const fallback = rule.cloneAfter({params:`not ${rule.params}`});
        // A declaration containing var() is accepted before substitution, even
        // when its colour function is unsupported. Do not let it mask rgba().
        fallback.walkDecls(decl => { if (decl.value.includes('color-mix(')) decl.remove(); });
    }
    return root.toString();
}

export default function chromeCompatibility() {
    return {
        name:'chrome-color-compatibility',
        enforce:'post',
        generateBundle(_options, bundle) {
            for (const asset of Object.values(bundle)) {
                if (asset.type === 'asset' && asset.fileName.endsWith('.css')) asset.source = compatibleColors(String(asset.source));
            }
        },
    };
}
