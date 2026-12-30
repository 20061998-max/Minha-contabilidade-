import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  ADMIN_CONFIRM_SHA256,
  ADMIN_PASSWORD_SHA256,
  ADMIN_USER_SHA256,
  MASTER_SECRET_KEY,
  SAFE_ALPHABET,
  WHATSAPP_SUPPORT_PHONE,
  deriveDeviceCode,
  generateLicenseCode,
} from '../utils/crypto';

interface ArchitectureViewProps {
  onNotify: (message: string) => void;
}

const HASH_ROWS = [
  {
    field: 'Usuário',
    normalization: 'trim()',
    hash: ADMIN_USER_SHA256,
  },
  {
    field: 'Senha',
    normalization: 'trim()',
    hash: ADMIN_PASSWORD_SHA256,
  },
  {
    field: 'Confirmação',
    normalization: 'trim().lowercase()',
    hash: ADMIN_CONFIRM_SHA256,
  },
];

const CHECKLIST_ROWS = [
  {
    title: 'Identificação por hardware e bloqueio offline',
    detail:
      'Lê Settings.Secure.ANDROID_ID, calcula SHA-256 e reduz para 8 caracteres XXXX-XXXX sem O, 0, I ou 1. Como usa o ANDROID_ID, limpar os dados do app mantém o mesmo código.',
  },
  {
    title: 'WhatsApp oficial com <queries> (Android 11 a 15+)',
    detail:
      'AndroidManifest.xml declara pacotes com.whatsapp e com.whatsapp.w4b mais intent VIEW https. Dispara https://wa.me/5548998091948?text=... com duas linhas exatas.',
  },
  {
    title: 'Validação HMAC-SHA256 offline',
    detail:
      'Usa javax.crypto.Mac (HmacSHA256) com a chave mestra interna e comparação em tempo constante via MessageDigest.isEqual. Ao conferir, salva app_desbloqueado = true.',
  },
  {
    title: 'Painel de administrador oculto',
    detail:
      'Detecta 5 toques em menos de 2000 ms no título "Ativação Necessária". O login compara exclusivamente os 3 hashes SHA-256 pré-calculados, sem credenciais em texto puro.',
  },
  {
    title: 'Cofres 100% isolados em SharedPreferences + org.json',
    detail:
      'Persistência nativa sem Room/Gson/Moshi: chaves separadas lancamentos_empresa_json e lancamentos_pessoal_json garantindo que Empresa e Pessoal nunca se misturem.',
  },
  {
    title: 'Fiado em amarelo e transferência Pró-labore',
    detail:
      'Lançamentos Fiado (A Receber) ficam fora do Caixa Livre até clicar em Receber (1 toque). A transferência Empresa -> Pessoal grava saída e entrada automaticamente.',
  },
  {
    title: 'Renda mensal, contas do mês e fundo de emergência',
    detail:
      'A aba Orçamento avalia automaticamente o percentual comprometido da renda com contas (Luz, Água, Condomínio, Aluguel, Carro, Investimento) e sugere quanto do salário guardar no fundo de emergência.',
  },
  {
    title: 'Perfil de usuário personalizável',
    detail:
      'Permite renomear livremente o cabeçalho do app (ex: Contabilidade Família Roque), salvando a preferência offline em SharedPreferences.',
  },
  {
    title: 'Metas financeiras com contabilidade programada',
    detail:
      'Permite cadastrar objetivos (Viagem, Carro, Casa, etc.) com valor e prazo em meses. O app analisa a sobra após contas e emergência e calcula a parcela mensal ideal ou sugere ajuste de prazo.',
  },
  {
    title: 'Ajuste automático ao tamanho da tela (ResponsiveLayout.kt)',
    detail:
      'Detecta largura, altura e orientação reais de qualquer aparelho via LocalConfiguration (celulares compactos < 360dp, padrão 360–599dp, dobráveis 600–839dp e tablets >= 840dp), recalculando paddings, tamanhos de fonte e largura máxima em tempo real.',
  },
  {
    title: 'Nome Minha Contabilidade e ícone oficial adaptativo + PNG',
    detail:
      'strings.xml, settings.gradle.kts e outputFileName do APK usam Minha Contabilidade. O ZIP exporta vetores adaptativos (API 26+) e PNGs reais em mipmap-mdpi até xxxhdpi (API 24–25) mais a versão de alta resolução em assets-store/.',
  },
  {
    title: 'Build automático do APK via GitHub Actions',
    detail:
      'O workflow .github/workflows/build-apk.yml detecta o projeto automaticamente, compila com Java 17, Android SDK 35 e Gradle 8.10.2 a cada push e publica o APK em Releases (download direto) e Artifacts (90 dias) com checksum SHA-256.',
  },
  {
    title: 'Backup completo offline (.json) e Planilha Excel (.csv)',
    detail:
      'Na engrenagem de Configurações, o app usa o Storage Access Framework nativo do Android (sem exigir permissão de armazenamento) para salvar/restaurar backups completos e exportar CSV com UTF-8 BOM compatível com Excel.',
  },
  {
    title: 'Navegação mensal, busca, filtros e edição de lançamentos',
    detail:
      'Controle mês a mês (< Mês >) ou acumulado total, busca por cliente/descrição/categoria, filtros rápidos (Todos, Entradas, Saídas, Fiado), edição de valores, registro da data de quitação do fiado e extrato no WhatsApp.',
  },
  {
    title: 'Acabamento de produção (segurança e UI real)',
    detail:
      'Cabeçalho limpo sem métricas de debug, revalidação HMAC-SHA256 da licença na inicialização, usesCleartextTraffic="false", barras de status/navegação escuras nativas (SystemBarStyle.dark), diálogos roláveis e regras R8/ProGuard para build release.',
  },
];

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ onNotify }) => {
  const [sampleAndroidId, setSampleAndroidId] = useState('a94f82e01c7b34d5');
  const [resultDeviceCode, setResultDeviceCode] = useState<string>('');
  const [resultLicense, setResultLicense] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleComputePair = async (e: React.FormEvent) => {
    e.preventDefault();
    const dev = await deriveDeviceCode(sampleAndroidId);
    const lic = await generateLicenseCode(dev);
    setResultDeviceCode(dev);
    setResultLicense(lic);
  };

  const handleCopyHash = async (hash: string, label: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(hash);
      onNotify(`Hash copiado (${label})`);
      setTimeout(() => setCopiedHash((prev) => (prev === hash ? null : prev)), 1600);
    } catch {
      onNotify('Não foi possível copiar o hash.');
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-12 border-t border-[#212936]">
      {/* Intro with official app icon */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#263040] bg-[#0B1526] shrink-0">
          <img
            src="/src/assets/images/app_icon_minha_contabilidade_1798611704997.jpg"
            alt="Ícone oficial do aplicativo Minha Contabilidade"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-[#F0F4F8] tracking-tight text-balance">
            Minha Contabilidade — Especificação e Build Automático
          </h2>
          <p className="text-[15px] text-[#94A3B8] mt-2 leading-relaxed">
            O código-fonte exportado em <strong className="text-[#E6EDF3]">Baixar Projeto .ZIP</strong> é um aplicativo Android real de produção em Kotlin/Compose (<span className="font-mono text-[#E6EDF3]">minSdk 24</span>,{' '}
            <span className="font-mono text-[#E6EDF3]">targetSdk 35</span>), pronto para uso diário com backup offline, CSV, edição completa, ícone oficial e GitHub Actions. A aba <strong className="text-[#E6EDF3]">Simulador App</strong> serve apenas para pré-visualização rápida no navegador.
          </p>
        </div>
      </div>

      {/* Specs table */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-[#E6EDF3]">01. Parâmetros do build e licenciamento</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#212936] divide-y sm:divide-y-0 sm:divide-x divide-[#212936]">
          <div className="py-4 sm:pr-6">
            <p className="text-xs text-[#8B98A9]">SDK Mínimo / Alvo</p>
            <p className="mt-1 font-mono text-sm text-[#E6EDF3] tabular-nums">API 24 · API 35</p>
          </div>
          <div className="py-4 sm:px-6">
            <p className="text-xs text-[#8B98A9]">Kotlin / Compose BOM</p>
            <p className="mt-1 font-mono text-sm text-[#E6EDF3] tabular-nums">2.0.21 · 2024.12.01</p>
          </div>
          <div className="py-4 sm:px-6">
            <p className="text-xs text-[#8B98A9]">Alfabeto seguro (32 chars)</p>
            <p className="mt-1 font-mono text-xs text-[#E6EDF3] break-all">{SAFE_ALPHABET}</p>
          </div>
          <div className="py-4 sm:pl-6">
            <p className="text-xs text-[#8B98A9]">WhatsApp de ativação</p>
            <p className="mt-1 font-mono text-sm text-[#22C55E] tabular-nums">
              +{WHATSAPP_SUPPORT_PHONE}
            </p>
          </div>
        </div>
      </section>

      {/* SHA-256 admin hashes */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#E6EDF3]">
            02. Hashes SHA-256 pré-calculados do painel administrativo
          </h3>
          <p className="text-sm text-[#8B98A9] mt-1">
            Nenhuma credencial de administrador é armazenada em texto puro em{' '}
            <span className="font-mono text-[#E6EDF3]">SecurityManager.kt</span>.
          </p>
        </div>

        <div className="overflow-x-auto border border-[#212936] rounded-xl bg-[#11161D]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#212936] text-xs text-[#8B98A9]">
                <th className="py-3 px-4 font-medium">Campo</th>
                <th className="py-3 px-4 font-medium">Normalização antes do hash</th>
                <th className="py-3 px-4 font-medium">Digest SHA-256 (hex)</th>
                <th className="py-3 px-4 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#212936] text-sm">
              {HASH_ROWS.map((row) => (
                <tr key={row.field} className="hover:bg-[#161D26] transition-colors">
                  <td className="py-3 px-4 font-medium text-[#E6EDF3] whitespace-nowrap">
                    {row.field}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#94A3B8] whitespace-nowrap">
                    {row.normalization}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#60A5FA] break-all">
                    {row.hash}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleCopyHash(row.hash, row.field)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#C9D1D9] hover:text-white"
                    >
                      {copiedHash === row.hash ? (
                        <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedHash === row.hash ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live HMAC tester */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#E6EDF3]">
            03. Verificador rápido HMAC-SHA256
          </h3>
          <p className="text-sm text-[#8B98A9] mt-1">
            Chave mestra configurada:{' '}
            <span className="font-mono text-[#E6EDF3]">{MASTER_SECRET_KEY}</span>
          </p>
        </div>

        <form
          onSubmit={handleComputePair}
          className="rounded-xl border border-[#212936] bg-[#11161D] p-5 flex flex-col md:flex-row gap-4 md:items-end"
        >
          <div className="flex-1">
            <label className="block text-xs text-[#8B98A9] mb-1.5">
              Qualquer ANDROID_ID de teste
            </label>
            <input
              type="text"
              value={sampleAndroidId}
              onChange={(e) => setSampleAndroidId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0D1117] border border-[#263040] font-mono text-sm text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Calcular Par
          </button>
        </form>

        {resultDeviceCode && resultLicense && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#212936] bg-[#11161D] p-4">
              <p className="text-xs text-[#8B98A9]">Código do aparelho (SHA-256)</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-[#E6EDF3] tracking-[0.12em] tabular-nums">
                {resultDeviceCode}
              </p>
            </div>
            <div className="rounded-xl border border-[#22C55E]/40 bg-[#123221] p-4">
              <p className="text-xs text-[#BBF7D0]">Chave de acesso esperada (HMAC-SHA256)</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-[#22C55E] tracking-[0.12em] tabular-nums">
                {resultLicense}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Checklist */}
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-[#E6EDF3]">
          04. Requisitos implementados no código nativo
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 border-t border-[#212936] pt-6">
          {CHECKLIST_ROWS.map((item, idx) => (
            <div key={item.title} className="space-y-1.5">
              <h4 className="text-sm font-semibold text-[#E6EDF3]">
                <span className="font-mono text-xs text-[#60A5FA] mr-2 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                {item.title}
              </h4>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Android Studio steps */}
      <section className="space-y-3 border-t border-[#212936] pt-6">
        <h3 className="text-base font-semibold text-[#E6EDF3]">
          05. Como abrir e compilar no Android Studio
        </h3>
        <ol className="space-y-2 text-sm text-[#94A3B8] list-decimal list-inside leading-relaxed">
          <li>Clique em <strong className="text-[#E6EDF3]">Baixar Projeto .ZIP</strong> no canto superior direito e extraia a pasta.</li>
          <li>No Android Studio, selecione <strong className="text-[#E6EDF3]">File → Open</strong> e escolha a pasta <span className="font-mono text-[#E6EDF3]">MinhaContabilidade</span>.</li>
          <li>Aguarde o <strong className="text-[#E6EDF3]">Gradle Sync</strong> baixar o Compose BOM e as dependências do AndroidX.</li>
          <li>Conecte um aparelho ou emulador (Android 7.0+ / API 24 até Android 15 / API 35) e execute <strong className="text-[#E6EDF3]">Run &apos;app&apos;</strong>.</li>
        </ol>
      </section>

      {/* GitHub Actions auto-build steps */}
      <section className="space-y-3 border-t border-[#212936] pt-6 pb-4">
        <h3 className="text-base font-semibold text-[#E6EDF3]">
          06. Como gerar o APK automaticamente ao subir no GitHub
        </h3>
        <ol className="space-y-2 text-sm text-[#94A3B8] list-decimal list-inside leading-relaxed">
          <li>Crie um repositório no GitHub e envie todo o conteúdo da pasta <span className="font-mono text-[#E6EDF3]">MinhaContabilidade</span> (incluindo a pasta oculta <span className="font-mono text-[#E6EDF3]">.github/workflows/build-apk.yml</span>).</li>
          <li>No GitHub, abra a aba <strong className="text-[#E6EDF3]">Actions</strong> e acompanhe a execução <strong className="text-[#E6EDF3]">Gerar APK - Minha Contabilidade</strong>.</li>
          <li>Ao concluir, baixe o APK pronto (<span className="font-mono text-[#E6EDF3]">Minha-Contabilidade-v1.0.0-debug.apk</span>) direto na aba <strong className="text-[#E6EDF3]">Releases → Minha Contabilidade - Último APK</strong> ou em <strong className="text-[#E6EDF3]">Actions → Artifacts → Minha-Contabilidade-APK</strong> (90 dias).</li>
          <li>Para versões numeradas, envie uma tag como <span className="font-mono text-[#E6EDF3]">v1.0.0</span> e o GitHub criará a Release versionada automaticamente.</li>
        </ol>
      </section>
    </div>
  );
};
