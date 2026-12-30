import React, { useMemo } from 'react';
import { AndroidSourceFile } from '../data/androidProjectFiles';

interface Token {
  text: string;
  className: string;
}

const KOTLIN_KEYWORDS = new Set([
  'package',
  'import',
  'class',
  'object',
  'enum',
  'data',
  'fun',
  'val',
  'var',
  'const',
  'private',
  'internal',
  'public',
  'override',
  'companion',
  'return',
  'if',
  'else',
  'when',
  'for',
  'in',
  'is',
  'as',
  'try',
  'catch',
  'finally',
  'true',
  'false',
  'null',
  'this',
  'super',
  'continue',
  'break',
  'get',
  'set',
  'by',
  'until',
  'to',
  'and',
]);

const GRADLE_KEYWORDS = new Set([
  'plugins',
  'id',
  'version',
  'apply',
  'android',
  'defaultConfig',
  'buildTypes',
  'release',
  'debug',
  'compileOptions',
  'kotlinOptions',
  'buildFeatures',
  'packaging',
  'resources',
  'dependencies',
  'implementation',
  'androidTestImplementation',
  'debugImplementation',
  'platform',
  'pluginManagement',
  'dependencyResolutionManagement',
  'repositories',
  'content',
  'include',
  'val',
  'true',
  'false',
]);

function tokenizeKotlinOrGradle(line: string, isGradle: boolean): Token[] {
  const tokens: Token[] = [];
  const keywords = isGradle ? GRADLE_KEYWORDS : KOTLIN_KEYWORDS;
  let i = 0;

  while (i < line.length) {
    const rest = line.slice(i);

    if (rest.startsWith('//')) {
      tokens.push({ text: rest, className: 'text-[#6E7B8B] italic' });
      break;
    }

    if (rest.startsWith('/*') || rest.startsWith(' *') || rest.startsWith('*/') || rest.startsWith('* ')) {
      if (line.trimStart().startsWith('*') || rest.startsWith('/*')) {
        tokens.push({ text: rest, className: 'text-[#6E7B8B] italic' });
        break;
      }
    }

    if (rest.startsWith('"""')) {
      tokens.push({ text: rest, className: 'text-[#A5D6FF]' });
      break;
    }

    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === '"') {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ text: line.slice(i, j), className: 'text-[#A5D6FF]' });
      i = j;
      continue;
    }

    if (line[i] === '@') {
      const match = rest.match(/^@[A-Za-z_][A-Za-z0-9_]*/);
      if (match) {
        tokens.push({ text: match[0], className: 'text-[#F2CC60]' });
        i += match[0].length;
        continue;
      }
    }

    const numMatch = rest.match(/^(?:0x[0-9A-Fa-f]+|\d+(?:\.\d+)?[fFL]?)\b/);
    if (numMatch) {
      tokens.push({ text: numMatch[0], className: 'text-[#79C0FF]' });
      i += numMatch[0].length;
      continue;
    }

    const wordMatch = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (wordMatch) {
      const word = wordMatch[0];
      if (keywords.has(word)) {
        tokens.push({ text: word, className: 'text-[#FF7B72]' });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ text: word, className: 'text-[#FFA657]' });
      } else if (line[i + word.length] === '(') {
        tokens.push({ text: word, className: 'text-[#D2A8FF]' });
      } else {
        tokens.push({ text: word, className: 'text-[#E6EDF3]' });
      }
      i += word.length;
      continue;
    }

    tokens.push({ text: line[i], className: 'text-[#C9D1D9]' });
    i++;
  }

  return tokens;
}

function tokenizeXml(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    const rest = line.slice(i);

    if (rest.startsWith('<!--')) {
      const endIdx = rest.indexOf('-->');
      const segment = endIdx >= 0 ? rest.slice(0, endIdx + 3) : rest;
      tokens.push({ text: segment, className: 'text-[#6E7B8B] italic' });
      i += segment.length;
      continue;
    }

    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') j++;
      if (j < line.length) j++;
      tokens.push({ text: line.slice(i, j), className: 'text-[#A5D6FF]' });
      i = j;
      continue;
    }

    const tagMatch = rest.match(/^<\/?[A-Za-z0-9_.:-]+/);
    if (tagMatch) {
      tokens.push({ text: tagMatch[0], className: 'text-[#7EE787]' });
      i += tagMatch[0].length;
      continue;
    }

    const attrMatch = rest.match(/^[A-Za-z0-9_:-]+(?==)/);
    if (attrMatch) {
      tokens.push({ text: attrMatch[0], className: 'text-[#79C0FF]' });
      i += attrMatch[0].length;
      continue;
    }

    if (rest.startsWith('/>') || rest.startsWith('?>')) {
      tokens.push({ text: rest.slice(0, 2), className: 'text-[#7EE787]' });
      i += 2;
      continue;
    }

    if (line[i] === '>') {
      tokens.push({ text: '>', className: 'text-[#7EE787]' });
      i++;
      continue;
    }

    tokens.push({ text: line[i], className: 'text-[#E6EDF3]' });
    i++;
  }

  return tokens;
}

function tokenizeYaml(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, className: 'text-[#6E7B8B] italic' }];
  }
  const keyMatch = line.match(/^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/);
  if (keyMatch) {
    const [, prefix, key, colon, space, value] = keyMatch;
    const tokens: Token[] = [];
    if (prefix) tokens.push({ text: prefix, className: 'text-[#8B98A9]' });
    tokens.push({ text: key, className: 'text-[#7EE787]' });
    tokens.push({ text: colon, className: 'text-[#C9D1D9]' });
    if (space) tokens.push({ text: space, className: 'text-[#C9D1D9]' });
    if (value) {
      const isBool = value === 'true' || value === 'false';
      tokens.push({
        text: value,
        className: isBool ? 'text-[#79C0FF]' : 'text-[#A5D6FF]',
      });
    }
    return tokens;
  }
  if (trimmed.startsWith('- ')) {
    const indent = line.slice(0, line.indexOf('- '));
    return [
      { text: `${indent}- `, className: 'text-[#8B98A9]' },
      { text: trimmed.slice(2), className: 'text-[#A5D6FF]' },
    ];
  }
  return [{ text: line, className: 'text-[#E6EDF3]' }];
}

function tokenizeMarkdown(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, className: 'text-[#79C0FF] font-semibold' }];
  }
  if (trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
    return [{ text: line, className: 'text-[#E6EDF3]' }];
  }
  return [{ text: line, className: 'text-[#C9D1D9]' }];
}

function tokenizeSimpleConfig(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, className: 'text-[#6E7B8B] italic' }];
  }
  const eqIdx = line.indexOf('=');
  if (eqIdx > 0) {
    return [
      { text: line.slice(0, eqIdx), className: 'text-[#79C0FF]' },
      { text: '=', className: 'text-[#C9D1D9]' },
      { text: line.slice(eqIdx + 1), className: 'text-[#A5D6FF]' },
    ];
  }
  return [{ text: line, className: 'text-[#E6EDF3]' }];
}

interface SyntaxHighlighterProps {
  code: string;
  language: AndroidSourceFile['language'];
}

export const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({ code, language }) => {
  const lines = useMemo(() => {
    const rawLines = code.replace(/\n$/, '').split('\n');
    return rawLines.map((line) => {
      if (language === 'kotlin') return tokenizeKotlinOrGradle(line, false);
      if (language === 'gradle') return tokenizeKotlinOrGradle(line, true);
      if (language === 'xml') return tokenizeXml(line);
      if (language === 'yaml') return tokenizeYaml(line);
      if (language === 'markdown') return tokenizeMarkdown(line);
      return tokenizeSimpleConfig(line);
    });
  }, [code, language]);

  return (
    <pre className="font-mono text-[13px] leading-[1.6] overflow-x-auto py-4">
      <code>
        {lines.map((tokens, index) => (
          <div
            key={index}
            className="flex min-w-max hover:bg-[#161D27] px-4 transition-colors duration-100"
          >
            <span className="w-11 pr-4 text-right select-none text-[#526071] tabular-nums shrink-0">
              {index + 1}
            </span>
            <span className="whitespace-pre">
              {tokens.length === 0 ? ' ' : tokens.map((t, i) => (
                <span key={i} className={t.className}>
                  {t.text}
                </span>
              ))}
            </span>
          </div>
        ))}
      </code>
    </pre>
  );
};
