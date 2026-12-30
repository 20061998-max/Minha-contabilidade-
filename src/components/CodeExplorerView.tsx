import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  FolderOpen,
  GitBranch,
  Search,
  Settings2,
} from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidSourceFile,
  FILE_GROUPS,
} from '../data/androidProjectFiles';
import { SyntaxHighlighter } from './SyntaxHighlighter';

interface CodeExplorerViewProps {
  onNotify: (message: string) => void;
}

function getFileIcon(language: AndroidSourceFile['language']) {
  switch (language) {
    case 'kotlin':
      return <FileCode2 className="w-4 h-4 text-[#60A5FA] shrink-0" />;
    case 'xml':
      return <FileText className="w-4 h-4 text-[#4ADE80] shrink-0" />;
    case 'gradle':
      return <Settings2 className="w-4 h-4 text-[#FBBF24] shrink-0" />;
    case 'yaml':
      return <GitBranch className="w-4 h-4 text-[#C084FC] shrink-0" />;
    case 'markdown':
      return <FileText className="w-4 h-4 text-[#38BDF8] shrink-0" />;
    default:
      return <FileText className="w-4 h-4 text-[#94A3B8] shrink-0" />;
  }
}

export const CodeExplorerView: React.FC<CodeExplorerViewProps> = ({ onNotify }) => {
  const [selectedFileId, setSelectedFileId] = useState<string>('security-manager');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeFile = useMemo(() => {
    return (
      ANDROID_PROJECT_FILES.find((f) => f.id === selectedFileId) ??
      ANDROID_PROJECT_FILES[0]
    );
  }, [selectedFileId]);

  const lineCount = useMemo(
    () => activeFile.content.replace(/\n$/, '').split('\n').length,
    [activeFile.content]
  );

  const totalLines = useMemo(
    () =>
      ANDROID_PROJECT_FILES.reduce(
        (acc, file) => acc + file.content.replace(/\n$/, '').split('\n').length,
        0
      ),
    []
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      onNotify(`Copiado: ${activeFile.name}`);
      setTimeout(() => setCopiedId((prev) => (prev === activeFile.id ? null : prev)), 1800);
    } catch {
      onNotify('Não foi possível copiar automaticamente. Selecione o texto manualmente.');
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.path.split('/').pop() ?? activeFile.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(`Arquivo baixado: ${activeFile.path.split('/').pop()}`);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-64px)] border-t border-[#212936]">
      {/* Sidebar file tree */}
      <aside className="w-full lg:w-[290px] xl:w-[310px] shrink-0 bg-[#11161D] border-b lg:border-b-0 lg:border-r border-[#212936] flex flex-col">
        <div className="p-4 border-b border-[#212936]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Estrutura do Projeto</h2>
            <span className="text-xs text-[#8B98A9] tabular-nums">
              {ANDROID_PROJECT_FILES.length} arquivos
            </span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-[#6E7B8B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar arquivo..."
              aria-label="Filtrar arquivos do projeto Android"
              className="w-full bg-[#0D1117] border border-[#263040] rounded-lg pl-9 pr-3 py-2 text-sm text-[#E6EDF3] placeholder:text-[#6E7B8B] focus:outline-none focus:border-[#3B82F6] transition-colors"
            />
          </div>
        </div>

        <nav
          aria-label="Arquivos do projeto Android"
          className="flex-1 overflow-y-auto py-3 max-h-[300px] lg:max-h-[calc(100vh-195px)]"
        >
          {filteredFiles.length === 0 ? (
            <p className="px-4 py-6 text-xs text-[#8B98A9]">
              Nenhum arquivo corresponde ao filtro.
            </p>
          ) : (
            FILE_GROUPS.map((group) => {
              const items = filteredFiles.filter((f) => f.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="mb-4 last:mb-0">
                  <div className="flex items-center gap-2 px-4 mb-1.5 text-xs font-medium text-[#8B98A9]">
                    <FolderOpen className="w-3.5 h-3.5 text-[#6E7B8B]" />
                    <span>{group}</span>
                  </div>
                  <ul>
                    {items.map((file) => {
                      const isActive = file.id === activeFile.id;
                      return (
                        <li key={file.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedFileId(file.id)}
                            className={`w-full flex items-center gap-2.5 px-4 py-2 text-left text-[13px] transition-colors ${
                              isActive
                                ? 'bg-[#1A2433] text-white font-medium'
                                : 'text-[#A8B3C2] hover:bg-[#161D26] hover:text-[#E6EDF3]'
                            }`}
                          >
                            {getFileIcon(file.language)}
                            <span className="truncate">{file.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </nav>

        <div className="hidden lg:block px-4 py-3 border-t border-[#212936] text-xs text-[#8B98A9]">
          <span>minSdk 24</span>
          <span className="mx-2 text-[#404C5E]" aria-hidden="true">
            ·
          </span>
          <span>targetSdk 35</span>
          <span className="mx-2 text-[#404C5E]" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums">{totalLines} linhas</span>
        </div>
      </aside>

      {/* Main code panel */}
      <section className="flex-1 min-w-0 flex flex-col bg-[#0D1117]">
        <div className="px-5 py-4 border-b border-[#212936] bg-[#10151C] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-mono text-[#E6EDF3] truncate">
              {getFileIcon(activeFile.language)}
              <span className="truncate">{activeFile.path}</span>
            </div>
            <p className="text-[13px] text-[#8B98A9] mt-1 leading-relaxed">
              {activeFile.summary}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs text-[#6E7B8B] tabular-nums mr-1 hidden sm:inline">
              {lineCount} linhas
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#2C3748] bg-[#161D27] text-[#E6EDF3] hover:bg-[#1F2937] transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Código</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadSingle}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#2C3748] bg-[#161D27] text-[#E6EDF3] hover:bg-[#1F2937] transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#0D1117]">
          <SyntaxHighlighter code={activeFile.content} language={activeFile.language} />
        </div>
      </section>
    </div>
  );
};
