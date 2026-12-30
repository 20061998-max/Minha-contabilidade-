import React, { useCallback, useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from './data/androidProjectFiles';
import { CodeExplorerView } from './components/CodeExplorerView';
import { AndroidSimulatorView } from './components/AndroidSimulatorView';
import { ArchitectureView } from './components/ArchitectureView';
import { verifyAdminCredentials } from './utils/crypto';

type AdminTab = 'app' | 'code' | 'architecture';

const APP_ICON_SRC = '/src/assets/images/app_icon_minha_contabilidade_1798611704997.jpg';

const MIPMAP_DENSITIES = [
  { folder: 'mipmap-mdpi', size: 48 },
  { folder: 'mipmap-hdpi', size: 72 },
  { folder: 'mipmap-xhdpi', size: 96 },
  { folder: 'mipmap-xxhdpi', size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
] as const;

async function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Falha ao carregar imagem do ícone.'));
      img.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function renderIconToPngBlob(
  img: HTMLImageElement,
  size: number,
  shape: 'rounded' | 'circle'
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Contexto 2D indisponível.'));
      return;
    }

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    } else {
      const r = size * 0.18;
      ctx.moveTo(r, 0);
      ctx.lineTo(size - r, 0);
      ctx.quadraticCurveTo(size, 0, size, r);
      ctx.lineTo(size, size - r);
      ctx.quadraticCurveTo(size, size, size - r, size);
      ctx.lineTo(r, size);
      ctx.quadraticCurveTo(0, size, 0, size - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, 0, 0, size, size);
    ctx.restore();

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Falha ao exportar PNG do ícone.'));
    }, 'image/png');
  });
}

async function addLauncherIconsToZip(rootFolder: JSZip): Promise<boolean> {
  try {
    const response = await fetch(APP_ICON_SRC);
    if (!response.ok) return false;
    const sourceBlob = await response.blob();
    rootFolder.file('assets-store/icon-512x512.jpg', sourceBlob);

    const img = await loadImageFromBlob(sourceBlob);
    for (const density of MIPMAP_DENSITIES) {
      const [squarePng, roundPng] = await Promise.all([
        renderIconToPngBlob(img, density.size, 'rounded'),
        renderIconToPngBlob(img, density.size, 'circle'),
      ]);
      rootFolder.file(`app/src/main/res/${density.folder}/ic_launcher.png`, squarePng);
      rootFolder.file(`app/src/main/res/${density.folder}/ic_launcher_round.png`, roundPng);
    }
    return true;
  } catch {
    return false;
  }
}

export default function App() {
  // Sessão administrativa mantida apenas em memória — usuários comuns veem somente o sistema de contabilidade
  const [isWebAdmin, setIsWebAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('app');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const [isZipping, setIsZipping] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleOpenAdminModal = () => {
    setAdminUser('');
    setAdminPass('');
    setAdminConfirm('');
    setAdminError(null);
    setShowAdminLogin(true);
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyAdminCredentials(adminUser, adminPass, adminConfirm);
    if (!ok) {
      setAdminError('Credenciais inválidas.');
      return;
    }
    setAdminError(null);
    setShowAdminLogin(false);
    setIsWebAdmin(true);
    setActiveTab('code');
    showToast('Painel administrativo liberado.');
  };

  const handleExitAdmin = () => {
    setIsWebAdmin(false);
    setActiveTab('app');
    showToast('Sessão administrativa encerrada.');
  };

  const handleDownloadZip = async () => {
    if (!isWebAdmin || isZipping) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('MinhaContabilidade');
      if (!rootFolder) throw new Error('Falha ao criar pasta raiz do ZIP.');

      ANDROID_PROJECT_FILES.forEach((file) => {
        rootFolder.file(file.path, file.content);
      });

      const iconsAdded = await addLauncherIconsToZip(rootFolder);

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Minha-Contabilidade-Android-Kotlin.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast(
        iconsAdded
          ? 'ZIP pronto com ícones PNG e GitHub Actions.'
          : 'Projeto exportado (.zip). Confira os ícones em res/.'
      );
    } catch {
      showToast('Não foi possível gerar o arquivo ZIP.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3] flex flex-col">
      {isWebAdmin ? (
        /* Barra exibida exclusivamente após login administrativo autenticado */
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#0D1117]/95 backdrop-blur-sm flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('app')}
            className="text-lg font-bold tracking-tight text-[#F0F4F8] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded"
          >
            Minha Contabilidade
          </button>

          <nav
            aria-label="Navegação administrativa"
            className="flex items-center gap-4 sm:gap-7 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('app')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'app'
                  ? 'text-white border-[#3B82F6]'
                  : 'text-[#8B98A9] border-transparent hover:text-[#E6EDF3]'
              }`}
            >
              Usar como Usuário
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'code'
                  ? 'text-white border-[#3B82F6]'
                  : 'text-[#8B98A9] border-transparent hover:text-[#E6EDF3]'
              }`}
            >
              Código Kotlin
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'architecture'
                  ? 'text-white border-[#3B82F6]'
                  : 'text-[#8B98A9] border-transparent hover:text-[#E6EDF3]'
              }`}
            >
              Arquitetura
            </button>
            <button
              type="button"
              onClick={handleExitAdmin}
              className="py-1 whitespace-nowrap shrink-0 text-[#8B98A9] hover:text-[#E6EDF3] transition-colors"
            >
              Sair
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isZipping ? 'Gerando ZIP...' : 'Baixar Projeto .ZIP'}
              </span>
              <span className="sm:hidden">{isZipping ? '...' : 'ZIP'}</span>
            </button>
          </div>
        </header>
      ) : (
        /* Cabeçalho limpo exibido para usuários finais — zero código ou dados técnicos */
        <header className="h-14 px-4 sm:px-6 flex items-center justify-center">
          <span className="text-base font-bold tracking-tight text-[#F0F4F8]">
            Minha Contabilidade
          </span>
        </header>
      )}

      <main className="flex-1">
        {isWebAdmin && activeTab === 'code' && <CodeExplorerView onNotify={showToast} />}
        {isWebAdmin && activeTab === 'architecture' && <ArchitectureView onNotify={showToast} />}
        {(!isWebAdmin || activeTab === 'app') && (
          <AndroidSimulatorView
            onNotify={showToast}
            hideDevChrome={!isWebAdmin}
            onOpenAdminPanel={isWebAdmin ? () => setActiveTab('code') : undefined}
          />
        )}
      </main>

      {/* Botão discreto para o administrador entrar no painel (não aparece nada técnico fora dele) */}
      {!isWebAdmin && (
        <footer className="py-4 px-4 flex items-center justify-center">
          <button
            type="button"
            onClick={handleOpenAdminModal}
            className="text-[11px] text-[#526071] hover:text-[#8B98A9] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#3B82F6] rounded px-2 py-1"
          >
            Administrador
          </button>
        </footer>
      )}

      {/* Modal de login administrativo validado pelos 3 hashes SHA-256 */}
      {showAdminLogin && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Acesso Administrativo"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#11161D] border border-[#263040] p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#FACC15] shrink-0" />
                <h2 className="text-base font-bold text-[#F0F4F8]">Painel Administrativo</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminLogin(false)}
                aria-label="Fechar"
                className="p-1 rounded-lg text-[#8B98A9] hover:text-white hover:bg-[#1B2430]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#8B98A9] mt-2 leading-relaxed">
              Informe suas credenciais de administrador para acessar o gerador, o código-fonte e o download do projeto.
            </p>

            <form onSubmit={handleAdminSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Usuário</label>
                <input
                  type="text"
                  value={adminUser}
                  onChange={(e) => {
                    setAdminUser(e.target.value);
                    setAdminError(null);
                  }}
                  autoComplete="off"
                  className="w-full h-10 px-3 rounded-lg bg-[#0D1117] border border-[#263040] text-sm text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Senha</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={adminPass}
                    onChange={(e) => {
                      setAdminPass(e.target.value);
                      setAdminError(null);
                    }}
                    autoComplete="off"
                    className="w-full h-10 pl-3 pr-10 rounded-lg bg-[#0D1117] border border-[#263040] text-sm text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((prev) => !prev)}
                    aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B98A9] hover:text-white"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">Confirmação</label>
                <input
                  type="text"
                  value={adminConfirm}
                  onChange={(e) => {
                    setAdminConfirm(e.target.value);
                    setAdminError(null);
                  }}
                  autoComplete="off"
                  className="w-full h-10 px-3 rounded-lg bg-[#0D1117] border border-[#263040] text-sm text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              {adminError && <p className="text-xs text-[#EF4444]">{adminError}</p>}

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors"
              >
                Entrar no Painel
              </button>
            </form>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#1C2532] border border-[#324054] text-xs font-medium text-[#F0F4F8] whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
