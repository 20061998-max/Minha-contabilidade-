import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Flag,
  KeyRound,
  Lock,
  LockOpen,
  Minus,
  Pencil,
  PiggyBank,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  SwapHorizIcon,
  Trash2,
  User,
  Wallet,
} from './SimIcons';
import {
  buildActivationWhatsAppMessage,
  buildActivationWhatsAppUrl,
  deriveDeviceCode,
  formatCurrencyBRL,
  formatDateTimeBR,
  generateLicenseCode,
  sanitizeCodeInput,
  validateLicenseCode,
  verifyAdminCredentials,
} from '../utils/crypto';

type SimRoute = 'activation' | 'admin_login' | 'admin_generator' | 'dashboard';
type VaultType = 'empresa' | 'pessoal';
type DashboardTab = 'empresa' | 'pessoal' | 'orcamento';
type TxType = 'ENTRADA' | 'SAIDA';

const CATEGORIES = [
  'Pix',
  'Dinheiro',
  'Cartão',
  'Fiado (A Receber)',
  'Mercadoria / Material',
  'Conta Fixa',
] as const;

type TxCategory = (typeof CATEGORIES)[number];

const BILL_CATEGORIES = [
  'Moradia',
  'Transporte',
  'Investimento',
  'Serviços',
  'Outros',
] as const;

type BillCategory = (typeof BILL_CATEGORIES)[number];

const BILL_SUGGESTIONS = [
  'Luz',
  'Água',
  'Condomínio',
  'Aluguel',
  'Carro',
  'Investimento',
  'Internet',
  'Mercado',
];

interface SimEntry {
  id: string;
  type: TxType;
  amount: number;
  description: string;
  category: TxCategory;
  timestamp: number;
  isPaid: boolean;
}

interface SimBill {
  id: string;
  name: string;
  amount: number;
  category: BillCategory;
  isPaid: boolean;
}

interface SimGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  desiredMonths: number;
  lastUpdatedMillis?: number;
}

const GOAL_SUGGESTIONS = ['Viagem', 'Carro', 'Casa', 'Notebook', 'Casamento', 'Estudos'];

const STORAGE_UNLOCKED = 'gestao_sim_app_desbloqueado';
const STORAGE_ANDROID_ID = 'gestao_sim_android_id';
const STORAGE_EMPRESA = 'gestao_sim_empresa_json';
const STORAGE_PESSOAL = 'gestao_sim_pessoal_json';
const STORAGE_PROFILE_NAME = 'gestao_sim_profile_name';
const STORAGE_INCOME = 'gestao_sim_monthly_income';
const STORAGE_BILLS = 'gestao_sim_monthly_bills_json';
const STORAGE_EMERGENCY_BAL = 'gestao_sim_emergency_balance';
const STORAGE_EMERGENCY_MONTHS = 'gestao_sim_emergency_months';
const STORAGE_GOALS = 'gestao_sim_goals_json';

function parseBRLInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/R\$/g, '')
    .replace(/\s+/g, '');
  const normalized =
    cleaned.includes(',') && cleaned.includes('.')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned.replace(',', '.');
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function loadEntries(key: string): SimEntry[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface AndroidSimulatorViewProps {
  onNotify: (message: string) => void;
  hideDevChrome?: boolean;
  onOpenAdminPanel?: () => void;
}

export const AndroidSimulatorView: React.FC<AndroidSimulatorViewProps> = ({
  onNotify,
  hideDevChrome = false,
  onOpenAdminPanel,
}) => {
  const [androidId, setAndroidId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_ANDROID_ID) || 'a94f82e01c7b34d5';
  });
  const [deviceCode, setDeviceCode] = useState<string>('----');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_UNLOCKED) === 'true';
  });
  // Sessão administrativa apenas em memória (nunca grava ativação falsa no armazenamento)
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [route, setRoute] = useState<SimRoute>(() =>
    localStorage.getItem(STORAGE_UNLOCKED) === 'true' ? 'dashboard' : 'activation'
  );

  // Activation screen states
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [activationError, setActivationError] = useState<string | null>(null);
  const titleTapTimestamps = useRef<number[]>([]);
  const [tapHintCount, setTapHintCount] = useState(0);

  // Admin login states
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  // Admin generator states
  const [rawClientMsg, setRawClientMsg] = useState('');
  const [sanitizedCode, setSanitizedCode] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [genError, setGenError] = useState<string | null>(null);

  // Finance dashboard states
  const [profileName, setProfileName] = useState<string>(() => {
    return localStorage.getItem(STORAGE_PROFILE_NAME) || 'Meu Perfil Financeiro';
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileDraft, setProfileDraft] = useState('');

  const [activeTab, setActiveTab] = useState<DashboardTab>('empresa');
  const vault: VaultType = activeTab === 'empresa' ? 'empresa' : 'pessoal';
  const [empresaEntries, setEmpresaEntries] = useState<SimEntry[]>(() =>
    loadEntries(STORAGE_EMPRESA)
  );
  const [pessoalEntries, setPessoalEntries] = useState<SimEntry[]>(() =>
    loadEntries(STORAGE_PESSOAL)
  );

  // Monthly budget & emergency fund states
  const [monthlyIncome, setMonthlyIncome] = useState<number>(() => {
    const num = Number(localStorage.getItem(STORAGE_INCOME));
    return Number.isFinite(num) && num >= 0 ? num : 0;
  });
  const [monthlyBills, setMonthlyBills] = useState<SimBill[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BILLS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [emergencyBalance, setEmergencyBalance] = useState<number>(() => {
    const num = Number(localStorage.getItem(STORAGE_EMERGENCY_BAL));
    return Number.isFinite(num) && num >= 0 ? num : 0;
  });
  const [emergencyMonths, setEmergencyMonths] = useState<number>(() => {
    const num = Number(localStorage.getItem(STORAGE_EMERGENCY_MONTHS));
    return [3, 6, 12].includes(num) ? num : 6;
  });

  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [incomeDraft, setIncomeDraft] = useState('');
  const [incomeError, setIncomeError] = useState<string | null>(null);

  const [showBillModal, setShowBillModal] = useState(false);
  const [billNameDraft, setBillNameDraft] = useState('');
  const [billAmountDraft, setBillAmountDraft] = useState('');
  const [billCatDraft, setBillCatDraft] = useState<BillCategory>('Moradia');
  const [billError, setBillError] = useState<string | null>(null);

  const [emergencyModalMode, setEmergencyModalMode] = useState<'deposit' | 'withdraw' | null>(null);
  const [emergencyDraft, setEmergencyDraft] = useState('');
  const [emergencyError, setEmergencyError] = useState<string | null>(null);

  // Savings goals states
  const [goals, setGoals] = useState<SimGoal[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GOALS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalTitleDraft, setGoalTitleDraft] = useState('');
  const [goalTargetDraft, setGoalTargetDraft] = useState('');
  const [goalMonthsDraft, setGoalMonthsDraft] = useState('12');
  const [goalError, setGoalError] = useState<string | null>(null);
  const [goalAdjustModal, setGoalAdjustModal] = useState<{
    goal: SimGoal;
    mode: 'deposit' | 'withdraw';
  } | null>(null);
  const [goalAdjustDraft, setGoalAdjustDraft] = useState('');
  const [goalAdjustError, setGoalAdjustError] = useState<string | null>(null);
  const [simWidth, setSimWidth] = useState<320 | 390 | 560>(390);

  const [txModalType, setTxModalType] = useState<TxType | null>(null);
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txCategory, setTxCategory] = useState<TxCategory>('Pix');
  const [txError, setTxError] = useState<string | null>(null);

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNote, setTransferNote] = useState('Pró-labore mensal');
  const [transferError, setTransferError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<SimEntry | null>(null);
  const [zapPreview, setZapPreview] = useState<{ title: string; url: string; text: string } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_ANDROID_ID, androidId);
    let active = true;
    deriveDeviceCode(androidId).then((code) => {
      if (active) setDeviceCode(code);
    });
    return () => {
      active = false;
    };
  }, [androidId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_EMPRESA, JSON.stringify(empresaEntries));
  }, [empresaEntries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PESSOAL, JSON.stringify(pessoalEntries));
  }, [pessoalEntries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROFILE_NAME, profileName);
  }, [profileName]);

  useEffect(() => {
    localStorage.setItem(STORAGE_INCOME, String(monthlyIncome));
  }, [monthlyIncome]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BILLS, JSON.stringify(monthlyBills));
  }, [monthlyBills]);

  useEffect(() => {
    localStorage.setItem(STORAGE_EMERGENCY_BAL, String(emergencyBalance));
  }, [emergencyBalance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_EMERGENCY_MONTHS, String(emergencyMonths));
  }, [emergencyMonths]);

  useEffect(() => {
    localStorage.setItem(STORAGE_GOALS, JSON.stringify(goals));
  }, [goals]);

  const budgetSummary = useMemo(() => {
    const totalBills = monthlyBills.reduce((acc, b) => acc + b.amount, 0);
    const committedPct = monthlyIncome > 0 ? (totalBills / monthlyIncome) * 100 : 0;
    const freeAfterBills = monthlyIncome - totalBills;

    let statusLabel = 'Defina sua renda';
    let statusClass = 'text-[#94A3B8]';
    let barColor = 'bg-[#475569]';
    if (monthlyIncome > 0) {
      if (committedPct <= 60) {
        statusLabel = 'Saudável';
        statusClass = 'text-[#22C55E]';
        barColor = 'bg-[#22C55E]';
      } else if (committedPct <= 85) {
        statusLabel = 'Atenção';
        statusClass = 'text-[#FACC15]';
        barColor = 'bg-[#FACC15]';
      } else {
        statusLabel = 'Orçamento apertado';
        statusClass = 'text-[#EF4444]';
        barColor = 'bg-[#EF4444]';
      }
    }

    const baseGoal = totalBills > 0 ? totalBills : monthlyIncome;
    const targetAmount = baseGoal * emergencyMonths;
    const progressPct =
      targetAmount > 0 ? Math.min(100, (emergencyBalance / targetAmount) * 100) : 0;

    let suggestedReserve = 0;
    let suggestedPct = 0;
    let reason = 'Informe sua renda mensal para calcular quanto guardar todo mês.';
    if (monthlyIncome > 0) {
      if (freeAfterBills <= 0) {
        reason = 'Suas contas igualam ou superam a renda mensal. Revise despesas antes de guardar.';
      } else if (freeAfterBills >= monthlyIncome * 0.25) {
        suggestedReserve = monthlyIncome * 0.2;
        suggestedPct = 20;
        reason = 'Seu orçamento está confortável. Recomendado guardar 20% da renda.';
      } else if (freeAfterBills >= monthlyIncome * 0.15) {
        suggestedReserve = monthlyIncome * 0.15;
        suggestedPct = 15;
        reason = 'Boa margem após contas. Recomendado guardar 15% da renda.';
      } else if (freeAfterBills >= monthlyIncome * 0.1) {
        suggestedReserve = monthlyIncome * 0.1;
        suggestedPct = 10;
        reason = 'Margem moderada. Recomendado guardar 10% da renda.';
      } else {
        suggestedReserve = freeAfterBills * 0.5;
        suggestedPct = Math.max(1, Math.round((suggestedReserve / monthlyIncome) * 100));
        reason = 'Orçamento apertado. Comece guardando metade do que sobra após as contas.';
      }
    }

    const remaining = Math.max(0, targetAmount - emergencyBalance);
    const monthsToGoal =
      targetAmount > 0 && remaining === 0
        ? 0
        : remaining > 0 && suggestedReserve > 0
        ? Math.ceil(remaining / suggestedReserve)
        : null;

    return {
      totalBills,
      committedPct,
      freeAfterBills,
      statusLabel,
      statusClass,
      barColor,
      targetAmount,
      progressPct,
      suggestedReserve,
      suggestedPct,
      reason,
      monthsToGoal,
    };
  }, [monthlyIncome, monthlyBills, emergencyBalance, emergencyMonths]);

  const goalAccounting = useMemo(() => {
    const freeAfterEmergency = Math.max(
      0,
      budgetSummary.freeAfterBills - budgetSummary.suggestedReserve
    );
    const plans = goals.map((goal) => {
      const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
      const progressPct =
        goal.targetAmount > 0 ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100) : 0;
      const safeMonths = Math.max(1, goal.desiredMonths);

      if (remaining <= 0) {
        return {
          goal,
          progressPct: 100,
          monthlyContribution: 0,
          statusLabel: 'Meta alcançada',
          statusColor: 'text-[#22C55E]',
          barColor: 'bg-[#22C55E]',
          borderClass: 'border-[#22C55E]/50',
          recommendation: 'Parabéns! Você atingiu 100% desta meta.',
        };
      }

      const monthlyNeed = remaining / safeMonths;
      if (freeAfterEmergency >= monthlyNeed && monthlyNeed > 0) {
        return {
          goal,
          progressPct,
          monthlyContribution: monthlyNeed,
          statusLabel: 'Cabe na contabilidade mensal',
          statusColor: 'text-[#22C55E]',
          barColor: 'bg-[#22C55E]',
          borderClass: 'border-[#22C55E]/45',
          recommendation: `Reserve ${formatCurrencyBRL(monthlyNeed)}/mês por ${safeMonths} meses sem comprometer contas nem emergência.`,
        };
      }
      if (budgetSummary.freeAfterBills >= monthlyNeed && monthlyNeed > 0) {
        const altCap = Math.max(freeAfterEmergency, budgetSummary.freeAfterBills * 0.5);
        const altMonths = Math.ceil(remaining / altCap);
        return {
          goal,
          progressPct,
          monthlyContribution: monthlyNeed,
          statusLabel: 'Ajuste o fundo ou prazo',
          statusColor: 'text-[#FACC15]',
          barColor: 'bg-[#FACC15]',
          borderClass: 'border-[#FACC15]/45',
          recommendation: `Cabe se reduzir o aporte da emergência temporariamente, ou estenda para ~${altMonths} meses.`,
        };
      }
      if (budgetSummary.freeAfterBills > 0) {
        const cap =
          freeAfterEmergency > 0 ? freeAfterEmergency : budgetSummary.freeAfterBills * 0.7;
        const realisticMonths = Math.ceil(remaining / cap);
        return {
          goal,
          progressPct,
          monthlyContribution: cap,
          statusLabel: 'Acima da sobra mensal',
          statusColor: 'text-[#EF4444]',
          barColor: 'bg-[#EF4444]',
          borderClass: 'border-[#EF4444]/45',
          recommendation: `Sobra insuficiente para ${formatCurrencyBRL(monthlyNeed)}/mês. Programado ${formatCurrencyBRL(cap)}/mês em ~${realisticMonths} meses.`,
        };
      }
      return {
        goal,
        progressPct,
        monthlyContribution: 0,
        statusLabel: 'Acima da sobra mensal',
        statusColor: 'text-[#EF4444]',
        barColor: 'bg-[#EF4444]',
        borderClass: 'border-[#EF4444]/45',
        recommendation: 'Defina sua renda mensal ou reduza contas fixas para programar esta meta.',
      };
    });

    const totalGoalsPerMonth = plans.reduce((acc, p) => acc + p.monthlyContribution, 0);
    const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const totalRemaining = goals.reduce(
      (acc, g) => acc + Math.max(0, g.targetAmount - g.currentAmount),
      0
    );
    const totalProgressPct =
      totalTarget > 0 ? Math.min(100, Math.max(0, (totalSaved / totalTarget) * 100)) : 0;
    const completedCount = goals.filter((g) => g.currentAmount >= g.targetAmount).length;
    const finalFreeBalance =
      budgetSummary.freeAfterBills - budgetSummary.suggestedReserve - totalGoalsPerMonth;

    return {
      plans,
      totalGoalsPerMonth,
      totalSaved,
      totalTarget,
      totalRemaining,
      totalProgressPct,
      completedCount,
      finalFreeBalance,
    };
  }, [goals, budgetSummary.freeAfterBills, budgetSummary.suggestedReserve]);

  const activeEntries = vault === 'empresa' ? empresaEntries : pessoalEntries;

  const summary = useMemo(() => {
    const entradas = activeEntries
      .filter((e) => e.type === 'ENTRADA' && !(e.category === 'Fiado (A Receber)' && !e.isPaid))
      .reduce((acc, e) => acc + e.amount, 0);
    const saidas = activeEntries
      .filter((e) => e.type === 'SAIDA')
      .reduce((acc, e) => acc + e.amount, 0);
    const fiadoPendente = activeEntries
      .filter((e) => e.category === 'Fiado (A Receber)' && !e.isPaid)
      .reduce((acc, e) => acc + e.amount, 0);
    return {
      entradas,
      saidas,
      saldo: entradas - saidas,
      fiadoPendente,
    };
  }, [activeEntries]);

  const handleTitleClick = () => {
    const now = performance.now();
    const recent = titleTapTimestamps.current.filter((t) => now - t <= 2000);
    recent.push(now);
    titleTapTimestamps.current = recent;
    setTapHintCount(recent.length);
    if (recent.length >= 5) {
      titleTapTimestamps.current = [];
      setTapHintCount(0);
      setAdminError(null);
      setRoute('admin_login');
      onNotify('Acesso oculto aberto: Login Administrativo');
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await validateLicenseCode(deviceCode, accessCodeInput);
    if (ok) {
      localStorage.setItem(STORAGE_UNLOCKED, 'true');
      setIsUnlocked(true);
      setActivationError(null);
      setRoute('dashboard');
      onNotify('Aplicativo desbloqueado permanentemente neste aparelho.');
    } else {
      setActivationError('Código de acesso inválido para este aparelho.');
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyAdminCredentials(adminUser, adminPass, adminConfirm);
    if (ok) {
      setAdminError(null);
      setIsAdminSession(true);
      setRoute('admin_generator');
      onNotify('Login administrativo autenticado via SHA-256.');
    } else {
      setAdminError('Credenciais inválidas.');
    }
  };

  const handleGenerateKey = async () => {
    const cleaned = sanitizeCodeInput(rawClientMsg);
    setSanitizedCode(cleaned);
    const key = await generateLicenseCode(cleaned);
    if (key) {
      setGeneratedKey(key);
      setGenError(null);
    } else {
      setGeneratedKey('');
      setGenError('Informe um código válido com 8 caracteres (XXXX-XXXX).');
    }
  };

  const handleCopyGenerated = async () => {
    if (!generatedKey) return;
    try {
      await navigator.clipboard.writeText(generatedKey);
      onNotify(`Código copiado: ${generatedKey}`);
    } catch {
      onNotify('Copie o código exibido manualmente.');
    }
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txModalType) return;
    const value = parseBRLInput(txAmount);
    if (!value) {
      setTxError('Informe um valor maior que zero.');
      return;
    }

    const isPendingFiado = txCategory === 'Fiado (A Receber)' && txModalType === 'ENTRADA';
    const newItem: SimEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: txModalType,
      amount: value,
      description: txDesc.trim(),
      category: txCategory,
      timestamp: Date.now(),
      isPaid: !isPendingFiado,
    };

    if (vault === 'empresa') {
      setEmpresaEntries((prev) => [newItem, ...prev]);
    } else {
      setPessoalEntries((prev) => [newItem, ...prev]);
    }

    setTxModalType(null);
    setTxAmount('');
    setTxDesc('');
    setTxCategory('Pix');
    setTxError(null);
    onNotify(isPendingFiado ? 'Fiado salvo em aberto (amarelo).' : 'Lançamento salvo.');
  };

  const handleMarkFiadoPaid = (id: string) => {
    const updater = (list: SimEntry[]) =>
      list.map((item) => (item.id === id ? { ...item, isPaid: true, type: 'ENTRADA' as TxType } : item));
    if (vault === 'empresa') {
      setEmpresaEntries(updater);
    } else {
      setPessoalEntries(updater);
    }
    onNotify('Fiado baixado no Caixa Livre!');
  };

  const handleTransferProfit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseBRLInput(transferAmount);
    if (!value) {
      setTransferError('Informe um valor válido maior que zero.');
      return;
    }
    const now = Date.now();
    const note = transferNote.trim() || 'Pró-labore / Lucro';

    const outItem: SimEntry = {
      id: `${now}-emp`,
      type: 'SAIDA',
      amount: value,
      description: `Transferência p/ Pessoal · ${note}`,
      category: 'Pix',
      timestamp: now,
      isPaid: true,
    };
    const inItem: SimEntry = {
      id: `${now}-pes`,
      type: 'ENTRADA',
      amount: value,
      description: `Recebido da Empresa · ${note}`,
      category: 'Pix',
      timestamp: now,
      isPaid: true,
    };

    setEmpresaEntries((prev) => [outItem, ...prev]);
    setPessoalEntries((prev) => [inItem, ...prev]);
    setShowTransferModal(false);
    setTransferAmount('');
    setTransferError(null);
    onNotify('Transferência lançada na Empresa (Saída) e no Pessoal (Entrada).');
  };

  const handleDeleteEntry = () => {
    if (!deleteTarget) return;
    if (vault === 'empresa') {
      setEmpresaEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    } else {
      setPessoalEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
    onNotify('Lançamento excluído.');
  };

  const handleResetLock = () => {
    localStorage.setItem(STORAGE_UNLOCKED, 'false');
    setIsUnlocked(false);
    setIsAdminSession(false);
    setAccessCodeInput('');
    setRoute('activation');
    onNotify('Bloqueio de licença reativado para teste.');
  };

  const openActivationZapPreview = () => {
    const text = buildActivationWhatsAppMessage(deviceCode);
    const url = buildActivationWhatsAppUrl(deviceCode);
    setZapPreview({
      title: 'Intent WhatsApp — Ativação',
      url,
      text,
    });
  };

  const openEntryZapPreview = (entry: SimEntry) => {
    const isFiado = entry.category === 'Fiado (A Receber)' && !entry.isPaid;
    const desc = entry.description || entry.category;
    const vaultLabel = vault === 'empresa' ? 'Empresa' : 'Pessoal';
    const text = isFiado
      ? `*Lembrete de Pagamento (Fiado)*\nReferente a: ${desc}\nValor pendente: *${formatCurrencyBRL(entry.amount)}*\nData: ${formatDateTimeBR(entry.timestamp)}\nCofre: ${vaultLabel}\n\nQualquer dúvida estou à disposição. Obrigado!`
      : `*Comprovante - ${vaultLabel}*\nTipo: ${entry.type === 'ENTRADA' ? 'Entrada' : 'Saída'}\nDescrição: ${desc}\nCategoria: ${entry.category}\nValor: *${formatCurrencyBRL(entry.amount)}*\nData: ${formatDateTimeBR(entry.timestamp)}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    setZapPreview({
      title: 'Intent WhatsApp — Lançamento',
      url,
      text,
    });
  };

  const accentText = vault === 'empresa' ? 'text-[#3B82F6]' : 'text-[#22C55E]';
  const accentBg = vault === 'empresa' ? 'bg-[#142847]' : 'bg-[#123221]';
  const accentBorder = vault === 'empresa' ? 'border-[#3B82F6]/40' : 'border-[#22C55E]/40';

  const availableCategories =
    txModalType === 'SAIDA'
      ? CATEGORIES.filter((c) => c !== 'Fiado (A Receber)')
      : CATEGORIES;

  return (
    <div
      className={`max-w-[1280px] mx-auto px-4 sm:px-6 ${
        hideDevChrome ? 'py-6' : 'py-8 border-t border-[#212936]'
      }`}
    >
      <div
        className={
          hideDevChrome
            ? 'flex flex-col items-center justify-center'
            : `grid grid-cols-1 gap-8 xl:gap-12 items-start ${
                simWidth === 560
                  ? 'xl:grid-cols-[580px_1fr]'
                  : 'lg:grid-cols-[410px_1fr]'
              }`
        }
      >
        {/* Android phone simulator */}
        <div
          className="mx-auto w-full transition-all duration-200"
          style={{ maxWidth: `${simWidth}px` }}
        >
          <div className="rounded-[34px] border-[8px] border-[#1F2733] bg-[#0B0F14] overflow-hidden">
            {/* Android status bar simulation */}
            <div className="h-8 px-6 bg-[#0B0F14] flex items-center justify-between text-[11px] font-medium text-[#94A3B8]">
              <span className="tabular-nums">22:06</span>
              <div className="w-16 h-4 rounded-full bg-[#18202B]" aria-hidden="true" />
              <span>100%</span>
            </div>

            {/* Viewport */}
            <div className="h-[680px] overflow-y-auto flex flex-col bg-[#0B0F14] text-[#F0F4F8] relative">
              {route === 'activation' && (
                <div className="flex-1 flex flex-col justify-center px-6 py-8">
                  <div className="flex justify-center mb-4">
                    <Lock className="w-11 h-11 text-[#3B82F6]" />
                  </div>
                  <button
                    type="button"
                    onClick={handleTitleClick}
                    className="text-[24px] font-bold text-center text-[#F0F4F8] cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded"
                  >
                    Ativação Necessária
                  </button>
                  <p className="text-xs text-[#94A3B8] text-center mt-2 leading-relaxed">
                    Envie o código abaixo para liberar este aparelho permanentemente offline.
                  </p>
                  {tapHintCount > 0 && (
                    <p className="text-[11px] text-[#60A5FA] text-center mt-1 tabular-nums">
                      Toques rápidos no título: {tapHintCount}/5
                    </p>
                  )}

                  <div className="mt-6 rounded-2xl bg-[#131922] border border-[#273241] p-5 text-center">
                    <p className="text-xs text-[#94A3B8]">Código deste aparelho</p>
                    <p className="mt-2 font-mono font-bold text-[28px] tracking-[0.14em] text-[#F0F4F8] tabular-nums">
                      {deviceCode}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openActivationZapPreview}
                    className="mt-4 w-full h-12 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Enviar Código no WhatsApp</span>
                  </button>

                  <form onSubmit={handleUnlock} className="mt-7 space-y-3">
                    <div>
                      <label className="block text-xs text-[#94A3B8] mb-1.5">
                        Cole seu código de acesso
                      </label>
                      <input
                        type="text"
                        value={accessCodeInput}
                        onChange={(e) => {
                          setAccessCodeInput(e.target.value);
                          setActivationError(null);
                        }}
                        placeholder="XXXX-XXXX"
                        className="w-full h-12 px-3.5 rounded-xl bg-[#131922] border border-[#273241] text-[#F0F4F8] font-mono text-base tracking-[0.12em] placeholder:text-[#4B586B] focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>

                    {activationError && (
                      <p className="text-xs text-[#EF4444]">{activationError}</p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <LockOpen className="w-4 h-4" />
                      <span>Desbloquear Aplicativo</span>
                    </button>

                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setAdminError(null);
                          setRoute('admin_login');
                        }}
                        className="text-[11px] text-[#64748B] hover:text-[#94A3B8] transition-colors"
                      >
                        Administrador
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {route === 'admin_login' && (
                <div className="flex-1 flex flex-col px-6 py-5">
                  <button
                    type="button"
                    onClick={() => setRoute('activation')}
                    className="w-9 h-9 rounded-lg hover:bg-[#1B2430] inline-flex items-center justify-center text-[#E6EDF3]"
                    aria-label="Voltar"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <div className="mt-4 flex items-center gap-2.5">
                    <ShieldCheck className="w-7 h-7 text-[#FACC15]" />
                    <h3 className="text-[22px] font-bold">Acesso Administrativo</h3>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                    As três credenciais são validadas exclusivamente via hash SHA-256 offline.
                  </p>

                  <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs text-[#94A3B8] mb-1">Usuário</label>
                      <input
                        type="text"
                        value={adminUser}
                        onChange={(e) => {
                          setAdminUser(e.target.value);
                          setAdminError(null);
                        }}
                        placeholder="Digite o usuário"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#131922] border border-[#273241] text-sm text-[#F0F4F8] focus:outline-none focus:border-[#3B82F6]"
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
                          placeholder="Digite a senha"
                          className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[#131922] border border-[#273241] text-sm text-[#F0F4F8] focus:outline-none focus:border-[#3B82F6]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                          aria-label="Mostrar ou ocultar senha"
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
                        placeholder="Palavra de confirmação"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#131922] border border-[#273241] text-sm text-[#F0F4F8] focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>

                    {adminError && <p className="text-xs text-[#EF4444]">{adminError}</p>}

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors"
                    >
                      Entrar no Painel
                    </button>
                  </form>
                </div>
              )}

              {route === 'admin_generator' && (
                <div className="flex-1 flex flex-col px-6 py-5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdminSession(false);
                      setRoute('activation');
                    }}
                    className="w-9 h-9 rounded-lg hover:bg-[#1B2430] inline-flex items-center justify-center text-[#E6EDF3]"
                    aria-label="Voltar para ativação"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <div className="mt-4 flex items-center gap-2.5">
                    <KeyRound className="w-7 h-7 text-[#22C55E]" />
                    <h3 className="text-[22px] font-bold">Gerador de Licença</h3>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                    Cole a mensagem inteira do WhatsApp ou apenas o código. A frase extra é removida automaticamente.
                  </p>

                  <div className="mt-5">
                    <label className="block text-xs text-[#94A3B8] mb-1.5">
                      Código enviado pelo cliente
                    </label>
                    <textarea
                      rows={3}
                      value={rawClientMsg}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRawClientMsg(val);
                        setSanitizedCode(sanitizeCodeInput(val));
                        setGeneratedKey('');
                        setGenError(null);
                      }}
                      placeholder={`código aparelho cliente\n\n${deviceCode}`}
                      className="w-full p-3 rounded-xl bg-[#131922] border border-[#273241] text-sm font-mono text-[#F0F4F8] placeholder:text-[#4B586B] focus:outline-none focus:border-[#3B82F6] resize-none"
                    />
                    {sanitizedCode && (
                      <p className="text-xs font-mono text-[#3B82F6] mt-1.5">
                        Código sanitizado: {sanitizedCode}
                      </p>
                    )}
                    {genError && <p className="text-xs text-[#EF4444] mt-1.5">{genError}</p>}
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateKey}
                    className="mt-4 w-full h-12 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors"
                  >
                    Gerar Código de Acesso
                  </button>

                  {generatedKey && (
                    <div className="mt-6 rounded-2xl bg-[#123221] border border-[#22C55E]/50 p-5 text-center">
                      <p className="text-xs text-[#E6EDF3]">Código de acesso liberado</p>
                      <p className="mt-2 font-mono font-bold text-[28px] tracking-[0.14em] text-[#22C55E] tabular-nums">
                        {generatedKey}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyGenerated}
                        className="mt-4 w-full h-10 rounded-xl border border-[#22C55E] text-[#22C55E] hover:bg-[#22C55E]/10 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        <span>Copiar Apenas o Código</span>
                      </button>
                    </div>
                  )}

                  {/* Exclusivo dentro do painel administrativo autenticado */}
                  <div className="mt-6 pt-5 border-t border-[#212936] space-y-2.5">
                    <p className="text-xs font-semibold text-[#F0F4F8]">
                      Uso Próprio do Administrador
                    </p>
                    <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                      Entre no sistema como usuário comum sem burlar a trava ou ative oficialmente este aparelho com a chave legítima.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdminSession(true);
                        setRoute('dashboard');
                      }}
                      className="w-full h-11 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#052E16] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Usar APK como Usuário Comum</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ownKey = await generateLicenseCode(deviceCode);
                        if (ownKey) {
                          localStorage.setItem(STORAGE_UNLOCKED, 'true');
                          setIsUnlocked(true);
                          setIsAdminSession(true);
                          onNotify(`Aparelho ativado com ${ownKey}`);
                          setRoute('dashboard');
                        }
                      }}
                      className="w-full h-10 rounded-xl border border-[#3B82F6] text-[#60A5FA] hover:bg-[#142847] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Ativar Este Aparelho Permanentemente</span>
                    </button>
                    {onOpenAdminPanel && (
                      <button
                        type="button"
                        onClick={onOpenAdminPanel}
                        className="w-full h-9 rounded-xl border border-[#2C3748] text-[#CBD5E1] hover:bg-[#161D27] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Abrir Painel Técnico / Baixar ZIP</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {route === 'dashboard' && (
                <div className="flex-1 flex flex-col">
                  {/* Top bar with editable profile name */}
                  <div className="px-4 py-2.5 flex items-center justify-between gap-2 bg-[#0B0F14]">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#F0F4F8] truncate">
                        {profileName}
                      </p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {activeTab === 'empresa'
                          ? 'Empresa'
                          : activeTab === 'pessoal'
                          ? 'Pessoal'
                          : 'Orçamento e Metas'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {isAdminSession && (
                        <button
                          type="button"
                          onClick={() => setRoute('admin_generator')}
                          className="px-2 py-1 rounded-lg text-[10px] font-medium text-[#94A3B8] hover:text-white hover:bg-[#1B2430]"
                        >
                          Admin
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDraft(profileName);
                          setShowProfileModal(true);
                        }}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#1B2430] shrink-0"
                        aria-label="Editar nome do perfil"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 3 Tabs: Empresa (Azul), Pessoal (Verde), Orçamento (Amarelo) */}
                  <div className="grid grid-cols-3 bg-[#131922] border-b border-[#273241]">
                    <button
                      type="button"
                      onClick={() => setActiveTab('empresa')}
                      className={`py-2.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1 border-b-2 transition-colors ${
                        activeTab === 'empresa'
                          ? 'text-[#3B82F6] border-[#3B82F6]'
                          : 'text-[#94A3B8] border-transparent hover:text-white'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Empresa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pessoal')}
                      className={`py-2.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1 border-b-2 transition-colors ${
                        activeTab === 'pessoal'
                          ? 'text-[#22C55E] border-[#22C55E]'
                          : 'text-[#94A3B8] border-transparent hover:text-white'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Pessoal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orcamento')}
                      className={`py-2.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1 border-b-2 transition-colors ${
                        activeTab === 'orcamento'
                          ? 'text-[#FACC15] border-[#FACC15]'
                          : 'text-[#94A3B8] border-transparent hover:text-white'
                      }`}
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Orçamento</span>
                    </button>
                  </div>

                  {activeTab === 'orcamento' ? (
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {/* Renda Mensal & Avaliação */}
                      <div className="rounded-2xl p-4 bg-[#131922] border border-[#273241] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-[#94A3B8]">Renda Mensal Base</p>
                            <p className="font-mono font-bold text-[22px] text-[#F0F4F8] tabular-nums">
                              {formatCurrencyBRL(monthlyIncome)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIncomeDraft(monthlyIncome > 0 ? String(monthlyIncome).replace('.', ',') : '');
                              setIncomeError(null);
                              setShowIncomeModal(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#3B82F6] text-[#3B82F6] text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Definir</span>
                          </button>
                        </div>

                        <div className="h-2 w-full rounded-full bg-[#1B2430] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${budgetSummary.barColor}`}
                            style={{ width: `${Math.min(100, budgetSummary.committedPct)}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px]">
                          <span className={`font-semibold ${budgetSummary.statusClass}`}>
                            Avaliação: {budgetSummary.statusLabel}
                          </span>
                          <span className="font-mono text-[#94A3B8] tabular-nums">
                            {Math.round(budgetSummary.committedPct)}% comprometida
                          </span>
                        </div>

                        <div className="pt-2.5 border-t border-[#273241] flex justify-between text-xs">
                          <div>
                            <p className="text-[#94A3B8] text-[11px]">Contas do Mês</p>
                            <p className="font-mono font-semibold text-[#EF4444] tabular-nums">
                              {formatCurrencyBRL(budgetSummary.totalBills)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[#94A3B8] text-[11px]">Sobra após contas</p>
                            <p
                              className={`font-mono font-semibold tabular-nums ${
                                budgetSummary.freeAfterBills >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
                              }`}
                            >
                              {formatCurrencyBRL(budgetSummary.freeAfterBills)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Fundo de Emergência Inteligente */}
                      <div className="rounded-2xl p-4 bg-[#123221] border border-[#22C55E]/45 space-y-2.5">
                        <div className="flex items-center gap-2">
                          <PiggyBank className="w-4 h-4 text-[#22C55E]" />
                          <p className="text-xs font-bold text-[#F0F4F8]">Fundo de Emergência</p>
                        </div>

                        <p className="text-xs font-semibold text-[#22C55E]">
                          {budgetSummary.suggestedReserve > 0
                            ? `Sugestão mensal: ${formatCurrencyBRL(budgetSummary.suggestedReserve)} (${budgetSummary.suggestedPct}% do salário)`
                            : budgetSummary.reason}
                        </p>
                        {budgetSummary.suggestedReserve > 0 && (
                          <p className="text-[11px] text-[#BBF7D0]/85 leading-relaxed">
                            {budgetSummary.reason}
                          </p>
                        )}

                        <div className="flex justify-between text-[11px] font-mono tabular-nums pt-1">
                          <span className="text-white">
                            Guardado: {formatCurrencyBRL(emergencyBalance)}
                          </span>
                          <span className="text-[#94A3B8]">
                            Meta ({emergencyMonths}m): {formatCurrencyBRL(budgetSummary.targetAmount)}
                          </span>
                        </div>

                        <div className="h-2 w-full rounded-full bg-[#0B0F14]/60 overflow-hidden">
                          <div
                            className="h-full bg-[#22C55E] transition-all duration-200"
                            style={{ width: `${budgetSummary.progressPct}%` }}
                          />
                        </div>

                        {budgetSummary.monthsToGoal !== null && (
                          <p className="text-[11px] text-[#E6EDF3]">
                            {budgetSummary.monthsToGoal === 0
                              ? 'Meta do fundo alcançada!'
                              : `Previsão p/ atingir a meta: ~${budgetSummary.monthsToGoal} meses`}
                          </p>
                        )}

                        <div className="flex gap-1.5 pt-0.5">
                          {[3, 6, 12].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setEmergencyMonths(m)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                                emergencyMonths === m
                                  ? 'bg-[#22C55E]/20 border-[#22C55E] text-[#BBF7D0]'
                                  : 'bg-[#0B0F14]/40 border-[#273241] text-[#94A3B8]'
                              }`}
                            >
                              {m} meses
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {budgetSummary.suggestedReserve > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setEmergencyBalance((prev) => prev + budgetSummary.suggestedReserve);
                                onNotify('Sugestão adicionada ao Fundo de Emergência!');
                              }}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#22C55E] text-[#052E16] text-[11px] font-bold whitespace-nowrap"
                            >
                              Guardar Sugestão
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEmergencyModalMode('deposit');
                              setEmergencyDraft('');
                              setEmergencyError(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#22C55E] text-[#22C55E] text-[11px] font-medium whitespace-nowrap"
                          >
                            + Depositar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEmergencyModalMode('withdraw');
                              setEmergencyDraft('');
                              setEmergencyError(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-[#273241] text-[#94A3B8] text-[11px] font-medium whitespace-nowrap"
                          >
                            - Retirar
                          </button>
                        </div>
                      </div>

                      {/* Metas e Contabilidade Programada */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1.5">
                          <Flag className="w-3.5 h-3.5 text-[#3B82F6]" />
                          <p className="text-xs font-semibold text-[#E6EDF3]">
                            Metas e Planejamento
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setGoalTitleDraft('');
                            setGoalTargetDraft('');
                            setGoalMonthsDraft('12');
                            setGoalError(null);
                            setShowGoalModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#3B82F6] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Nova Meta</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {GOAL_SUGGESTIONS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setGoalTitleDraft(s);
                              setGoalTargetDraft('');
                              setGoalMonthsDraft('12');
                              setGoalError(null);
                              setShowGoalModal(true);
                            }}
                            className="px-2 py-1 rounded-lg bg-[#131922] border border-[#273241] text-[11px] text-[#C9D1D9] hover:border-[#3B82F6]"
                          >
                            + {s}
                          </button>
                        ))}
                      </div>

                      {/* Saldo consolidado sempre visível quando há metas */}
                      {goals.length > 0 && (
                        <div className="rounded-xl p-3.5 bg-[#123221] border border-[#22C55E]/45 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-bold text-[#22C55E]">
                              Saldo Total dos Objetivos
                            </p>
                            <span className="text-[10px] text-[#BBF7D0] tabular-nums">
                              {goalAccounting.completedCount} de {goals.length} concluídas
                            </span>
                          </div>
                          <p className="font-mono text-xl font-bold text-white tabular-nums">
                            {formatCurrencyBRL(goalAccounting.totalSaved)}
                          </p>
                          <div className="h-2 w-full rounded-full bg-[#0B0F14] overflow-hidden">
                            <div
                              className="h-full bg-[#22C55E] transition-all duration-200"
                              style={{ width: `${goalAccounting.totalProgressPct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums">
                            <span
                              className={
                                goalAccounting.totalRemaining <= 0
                                  ? 'text-[#22C55E] font-semibold'
                                  : 'text-[#E6EDF3]'
                              }
                            >
                              {goalAccounting.totalRemaining <= 0
                                ? 'Todos os objetivos alcançados!'
                                : `Falta: ${formatCurrencyBRL(goalAccounting.totalRemaining)}`}
                            </span>
                            <span className="text-[#94A3B8]">
                              {goalAccounting.totalProgressPct.toFixed(1)}% de{' '}
                              {formatCurrencyBRL(goalAccounting.totalTarget)}
                            </span>
                          </div>
                        </div>
                      )}

                      {goals.length > 0 && monthlyIncome > 0 && (
                        <div className="rounded-xl p-3 bg-[#142847] border border-[#3B82F6]/45 space-y-1">
                          <p className="text-[11px] font-bold text-[#F0F4F8]">
                            Contabilidade Mensal Programada
                          </p>
                          <p className="text-[10px] text-[#BFDBFE] leading-relaxed tabular-nums">
                            Contas ({formatCurrencyBRL(budgetSummary.totalBills)}) + Emergência ({formatCurrencyBRL(budgetSummary.suggestedReserve)}) + Metas ({formatCurrencyBRL(goalAccounting.totalGoalsPerMonth)})
                          </p>
                          <p
                            className={`font-mono text-xs font-bold tabular-nums ${
                              goalAccounting.finalFreeBalance >= 0
                                ? 'text-[#22C55E]'
                                : 'text-[#EF4444]'
                            }`}
                          >
                            Saldo livre final: {formatCurrencyBRL(goalAccounting.finalFreeBalance)}
                          </p>
                        </div>
                      )}

                      {goalAccounting.plans.length === 0 ? (
                        <div className="rounded-xl bg-[#131922] border border-[#273241] p-3.5 text-xs text-[#94A3B8] leading-relaxed">
                          Crie uma meta (ex: Viagem, Carro, Casa) para o app manter seu saldo guardado atualizado, mostrar quanto falta e programar automaticamente quanto guardar por mês.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {goalAccounting.plans.map((plan) => {
                            const remaining = Math.max(
                              0,
                              plan.goal.targetAmount - plan.goal.currentAmount
                            );
                            return (
                              <div
                                key={plan.goal.id}
                                className={`rounded-xl p-3 bg-[#131922] border ${plan.borderClass} space-y-2`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#F0F4F8] truncate">
                                      {plan.goal.title}
                                    </p>
                                    <p className={`text-[10px] font-semibold ${plan.statusColor}`}>
                                      {plan.statusLabel}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setGoals((prev) => prev.filter((g) => g.id !== plan.goal.id))
                                    }
                                    className="p-1 text-[#94A3B8] hover:text-[#EF4444] shrink-0"
                                    aria-label="Excluir meta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="flex items-end justify-between gap-2">
                                  <div>
                                    <p className="text-[10px] text-[#94A3B8]">Já guardado</p>
                                    <p className="font-mono text-sm font-bold text-[#22C55E] tabular-nums">
                                      {formatCurrencyBRL(plan.goal.currentAmount)}
                                    </p>
                                  </div>
                                  <div className="text-right font-mono tabular-nums">
                                    <p
                                      className={`text-[11px] font-semibold ${
                                        remaining <= 0 ? 'text-[#22C55E]' : 'text-[#E6EDF3]'
                                      }`}
                                    >
                                      {remaining <= 0
                                        ? 'Objetivo alcançado!'
                                        : `Falta: ${formatCurrencyBRL(remaining)}`}
                                    </p>
                                    <p className="text-[10px] text-[#94A3B8]">
                                      Meta: {formatCurrencyBRL(plan.goal.targetAmount)} (
                                      {plan.progressPct.toFixed(1)}%)
                                    </p>
                                  </div>
                                </div>

                                <div className="h-2 w-full rounded-full bg-[#1B2430] overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-200 ${plan.barColor}`}
                                    style={{ width: `${plan.progressPct}%` }}
                                  />
                                </div>

                                {plan.goal.lastUpdatedMillis && (
                                  <p className="text-[10px] text-[#8B98A9]">
                                    Saldo atualizado em{' '}
                                    {formatDateTimeBR(plan.goal.lastUpdatedMillis)}
                                  </p>
                                )}

                                <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                                  {plan.recommendation}
                                </p>

                                <div className="flex flex-wrap gap-1.5">
                                  {plan.monthlyContribution > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const now = Date.now();
                                        setGoals((prev) =>
                                          prev.map((g) =>
                                            g.id === plan.goal.id
                                              ? {
                                                  ...g,
                                                  currentAmount:
                                                    g.currentAmount + plan.monthlyContribution,
                                                  lastUpdatedMillis: now,
                                                }
                                              : g
                                          )
                                        );
                                        onNotify(
                                          `Parcela guardada em ${plan.goal.title}!`
                                        );
                                      }}
                                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#22C55E] text-[#052E16] text-[11px] font-bold whitespace-nowrap"
                                    >
                                      Guardar {formatCurrencyBRL(plan.monthlyContribution)}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setGoalAdjustModal({ goal: plan.goal, mode: 'deposit' });
                                      setGoalAdjustDraft('');
                                      setGoalAdjustError(null);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg border border-[#3B82F6] text-[#3B82F6] text-[11px] font-medium whitespace-nowrap"
                                  >
                                    + Depositar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setGoalAdjustModal({ goal: plan.goal, mode: 'withdraw' });
                                      setGoalAdjustDraft('');
                                      setGoalAdjustError(null);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg border border-[#273241] text-[#94A3B8] text-[11px] font-medium whitespace-nowrap"
                                  >
                                    - Retirar
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Contas do Mês */}
                      <div className="flex items-center justify-between pt-2">
                        <p className="text-xs font-semibold text-[#E6EDF3]">Contas do Mês</p>
                        <button
                          type="button"
                          onClick={() => {
                            setBillNameDraft('');
                            setBillAmountDraft('');
                            setBillCatDraft('Moradia');
                            setBillError(null);
                            setShowBillModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#3B82F6] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {BILL_SUGGESTIONS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setBillNameDraft(s);
                              setBillAmountDraft('');
                              setBillCatDraft(
                                s === 'Carro'
                                  ? 'Transporte'
                                  : s === 'Investimento'
                                  ? 'Investimento'
                                  : s === 'Internet'
                                  ? 'Serviços'
                                  : 'Moradia'
                              );
                              setBillError(null);
                              setShowBillModal(true);
                            }}
                            className="px-2 py-1 rounded-lg bg-[#131922] border border-[#273241] text-[11px] text-[#C9D1D9] hover:border-[#3B82F6]"
                          >
                            + {s}
                          </button>
                        ))}
                      </div>

                      {monthlyBills.length === 0 ? (
                        <div className="rounded-xl bg-[#131922] border border-[#273241] p-4 text-xs text-[#94A3B8] leading-relaxed">
                          Nenhuma conta cadastrada. Toque em + Luz, + Água, + Condomínio, + Aluguel, + Carro ou + Investimento.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {monthlyBills.map((bill) => (
                            <div
                              key={bill.id}
                              className={`rounded-xl p-3 border flex items-center gap-2 ${
                                bill.isPaid
                                  ? 'bg-[#131922] border-[#22C55E]/50'
                                  : 'bg-[#131922] border-[#273241]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setMonthlyBills((prev) =>
                                    prev.map((b) =>
                                      b.id === bill.id ? { ...b, isPaid: !b.isPaid } : b
                                    )
                                  )
                                }
                                className="shrink-0"
                                aria-label={bill.isPaid ? 'Marcar como pendente' : 'Marcar como paga'}
                              >
                                {bill.isPaid ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#6E7B8B]" />
                                )}
                              </button>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-[#F0F4F8] truncate">
                                  {bill.name}
                                </p>
                                <p
                                  className={`text-[10px] ${
                                    bill.isPaid ? 'text-[#22C55E]' : 'text-[#94A3B8]'
                                  }`}
                                >
                                  {bill.category} · {bill.isPaid ? 'Paga' : 'Pendente'}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-bold text-[#E6EDF3] tabular-nums shrink-0">
                                {formatCurrencyBRL(bill.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMonthlyBills((prev) => prev.filter((b) => b.id !== bill.id))
                                }
                                className="p-1 text-[#94A3B8] hover:text-[#EF4444] shrink-0"
                                aria-label="Remover conta"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                  /* Scroll body Empresa / Pessoal */
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {/* Summary card */}
                    <div className={`rounded-2xl p-4 border ${accentBg} ${accentBorder}`}>
                      <p className="text-xs text-[#E6EDF3]/85">
                        {vault === 'empresa'
                          ? 'Caixa Livre da Empresa'
                          : 'Saldo Pessoal Disponível'}
                      </p>
                      <p
                        className={`mt-1 font-mono font-bold text-[26px] tabular-nums ${
                          summary.saldo >= 0 ? accentText : 'text-[#EF4444]'
                        }`}
                      >
                        {formatCurrencyBRL(summary.saldo)}
                      </p>
                      {summary.fiadoPendente > 0 && (
                        <p className="mt-1 text-[11px] text-[#FACC15] tabular-nums">
                          Fiado a receber (fora do caixa): {formatCurrencyBRL(summary.fiadoPendente)}
                        </p>
                      )}

                      <div className="mt-3 pt-3 border-t border-[#273241] flex justify-between text-xs">
                        <div>
                          <p className="text-[#94A3B8]">Total de Entradas</p>
                          <p className="font-mono font-semibold text-[#22C55E] tabular-nums mt-0.5">
                            {formatCurrencyBRL(summary.entradas)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[#94A3B8]">Total de Saídas</p>
                          <p className="font-mono font-semibold text-[#EF4444] tabular-nums mt-0.5">
                            {formatCurrencyBRL(summary.saidas)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* + Entrada / - Saída */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTxModalType('ENTRADA');
                          setTxCategory('Pix');
                          setTxError(null);
                        }}
                        className="h-12 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#052E16] text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ Entrada</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTxModalType('SAIDA');
                          setTxCategory('Mercadoria / Material');
                          setTxError(null);
                        }}
                        className="h-12 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                        <span>- Saída</span>
                      </button>
                    </div>

                    {/* Exclusively on Empresa tab */}
                    {vault === 'empresa' && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowTransferModal(true);
                          setTransferError(null);
                        }}
                        className="w-full h-11 px-3 rounded-xl border border-[#3B82F6] text-[#3B82F6] hover:bg-[#3B82F6]/10 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <SwapHorizIcon className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          Transferir Lucro / Pró-labore para Pessoal
                        </span>
                      </button>
                    )}

                    <p className="pt-2 text-xs font-semibold text-[#E6EDF3]">
                      Lançamentos ({vault === 'empresa' ? 'Empresa' : 'Pessoal'})
                    </p>

                    {activeEntries.length === 0 ? (
                      <div className="rounded-xl bg-[#131922] border border-[#273241] p-4 text-xs text-[#94A3B8] leading-relaxed">
                        Nenhum lançamento neste cofre ainda. Toque em + Entrada ou - Saída para registrar.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {activeEntries.map((entry) => {
                          const isFiado =
                            entry.category === 'Fiado (A Receber)' && !entry.isPaid;
                          return (
                            <div
                              key={entry.id}
                              className={`rounded-xl p-3 border ${
                                isFiado
                                  ? 'bg-[#3A300F] border-[#FACC15]/70'
                                  : 'bg-[#131922] border-[#273241]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#F0F4F8] truncate">
                                    {entry.description || entry.category}
                                  </p>
                                  <p
                                    className={`text-[11px] mt-0.5 ${
                                      isFiado ? 'text-[#FACC15]' : 'text-[#94A3B8]'
                                    }`}
                                  >
                                    {entry.category} · {formatDateTimeBR(entry.timestamp)}
                                  </p>
                                </div>
                                <span
                                  className={`font-mono font-bold text-xs tabular-nums shrink-0 ${
                                    isFiado
                                      ? 'text-[#FACC15]'
                                      : entry.type === 'ENTRADA'
                                      ? 'text-[#22C55E]'
                                      : 'text-[#EF4444]'
                                  }`}
                                >
                                  {isFiado ? '' : entry.type === 'ENTRADA' ? '+ ' : '- '}
                                  {formatCurrencyBRL(entry.amount)}
                                </span>
                              </div>

                              <div className="mt-2.5 flex items-center gap-2">
                                {isFiado && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkFiadoPaid(entry.id)}
                                    className="px-2.5 py-1 rounded-lg bg-[#22C55E] text-[#052E16] text-[11px] font-bold inline-flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Receber</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => openEntryZapPreview(entry)}
                                  className="px-2.5 py-1 rounded-lg border border-[#16A34A] text-[#22C55E] text-[11px] font-medium inline-flex items-center gap-1"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Zap</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(entry)}
                                  className="ml-auto p-1 text-[#94A3B8] hover:text-[#EF4444]"
                                  aria-label="Excluir lançamento"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  )}
                </div>
              )}

              {/* Modals inside phone screen */}
              {showProfileModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = profileDraft.trim() || 'Meu Perfil Financeiro';
                      setProfileName(clean);
                      setShowProfileModal(false);
                      onNotify(`Perfil atualizado: ${clean}`);
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">Nome do Perfil</h4>
                    <p className="text-[11px] text-[#94A3B8]">
                      Ex: Contabilidade Família Roque, Loja Centro, Caixa Pessoal.
                    </p>
                    <input
                      type="text"
                      value={profileDraft}
                      onChange={(e) => setProfileDraft(e.target.value)}
                      placeholder="Contabilidade Família Roque"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowProfileModal(false)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-bold"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {showIncomeModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseBRLInput(incomeDraft);
                      if (!val) {
                        setIncomeError('Informe um valor válido maior que zero.');
                        return;
                      }
                      setMonthlyIncome(val);
                      setShowIncomeModal(false);
                      onNotify('Renda mensal salva e orçamento recalculado.');
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">Definir Renda Mensal</h4>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={incomeDraft}
                      onChange={(e) => {
                        setIncomeDraft(e.target.value);
                        setIncomeError(null);
                      }}
                      placeholder="3500,00"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    {incomeError && <p className="text-[11px] text-[#EF4444]">{incomeError}</p>}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowIncomeModal(false)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-bold"
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {showGoalModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const target = parseBRLInput(goalTargetDraft);
                      const months = parseInt(goalMonthsDraft.trim(), 10);
                      if (!goalTitleDraft.trim() || !target || !Number.isFinite(months) || months <= 0) {
                        setGoalError('Preencha objetivo, valor e prazo em meses válidos.');
                        return;
                      }
                      setGoals((prev) => [
                        {
                          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          title: goalTitleDraft.trim(),
                          targetAmount: target,
                          currentAmount: 0,
                          desiredMonths: months,
                        },
                        ...prev,
                      ]);
                      setShowGoalModal(false);
                      onNotify(`Meta programada: ${goalTitleDraft.trim()}`);
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">Nova Meta Financeira</h4>
                    <input
                      type="text"
                      value={goalTitleDraft}
                      onChange={(e) => {
                        setGoalTitleDraft(e.target.value);
                        setGoalError(null);
                      }}
                      placeholder="Ex: Viagem para praia, Carro"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm text-white"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={goalTargetDraft}
                      onChange={(e) => {
                        setGoalTargetDraft(e.target.value);
                        setGoalError(null);
                      }}
                      placeholder="Valor da meta (R$)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      value={goalMonthsDraft}
                      onChange={(e) => {
                        setGoalMonthsDraft(e.target.value);
                        setGoalError(null);
                      }}
                      placeholder="Prazo desejado (meses)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    {goalError && <p className="text-[11px] text-[#EF4444]">{goalError}</p>}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowGoalModal(false)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-bold"
                      >
                        Programar Meta
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {goalAdjustModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseBRLInput(goalAdjustDraft);
                      if (!val) {
                        setGoalAdjustError('Informe um valor válido maior que zero.');
                        return;
                      }
                      const delta = goalAdjustModal.mode === 'deposit' ? val : -val;
                      const now = Date.now();
                      setGoals((prev) =>
                        prev.map((g) =>
                          g.id === goalAdjustModal.goal.id
                            ? {
                                ...g,
                                currentAmount: Math.max(0, g.currentAmount + delta),
                                lastUpdatedMillis: now,
                              }
                            : g
                        )
                      );
                      setGoalAdjustModal(null);
                      onNotify(
                        goalAdjustModal.mode === 'deposit'
                          ? `Depósito registrado em ${goalAdjustModal.goal.title}.`
                          : `Retirada registrada em ${goalAdjustModal.goal.title}.`
                      );
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">
                      {goalAdjustModal.mode === 'deposit'
                        ? `Depositar em ${goalAdjustModal.goal.title}`
                        : `Retirar de ${goalAdjustModal.goal.title}`}
                    </h4>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={goalAdjustDraft}
                      onChange={(e) => {
                        setGoalAdjustDraft(e.target.value);
                        setGoalAdjustError(null);
                      }}
                      placeholder="Valor (R$)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    {goalAdjustError && (
                      <p className="text-[11px] text-[#EF4444]">{goalAdjustError}</p>
                    )}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setGoalAdjustModal(null)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#22C55E] text-[#052E16] text-xs font-bold"
                      >
                        Confirmar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {showBillModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseBRLInput(billAmountDraft);
                      if (!billNameDraft.trim() || !val) {
                        setBillError('Informe o nome da conta e um valor maior que zero.');
                        return;
                      }
                      setMonthlyBills((prev) => [
                        {
                          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          name: billNameDraft.trim(),
                          amount: val,
                          category: billCatDraft,
                          isPaid: false,
                        },
                        ...prev,
                      ]);
                      setShowBillModal(false);
                      onNotify(`Conta adicionada: ${billNameDraft.trim()}`);
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">Nova Conta do Mês</h4>
                    <input
                      type="text"
                      value={billNameDraft}
                      onChange={(e) => {
                        setBillNameDraft(e.target.value);
                        setBillError(null);
                      }}
                      placeholder="Ex: Luz, Aluguel, Investimento"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm text-white"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={billAmountDraft}
                      onChange={(e) => {
                        setBillAmountDraft(e.target.value);
                        setBillError(null);
                      }}
                      placeholder="Valor mensal (R$)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {BILL_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setBillCatDraft(cat)}
                          className={`px-2 py-1 rounded-lg text-[11px] border ${
                            billCatDraft === cat
                              ? 'bg-[#142847] border-[#3B82F6] text-white'
                              : 'bg-[#11161D] border-[#2D394A] text-[#94A3B8]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    {billError && <p className="text-[11px] text-[#EF4444]">{billError}</p>}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowBillModal(false)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-bold"
                      >
                        Adicionar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {emergencyModalMode && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseBRLInput(emergencyDraft);
                      if (!val) {
                        setEmergencyError('Informe um valor válido maior que zero.');
                        return;
                      }
                      setEmergencyBalance((prev) =>
                        Math.max(0, prev + (emergencyModalMode === 'deposit' ? val : -val))
                      );
                      setEmergencyModalMode(null);
                      onNotify(
                        emergencyModalMode === 'deposit'
                          ? 'Depósito registrado no Fundo de Emergência.'
                          : 'Retirada registrada no Fundo de Emergência.'
                      );
                    }}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">
                      {emergencyModalMode === 'deposit'
                        ? 'Depositar no Fundo'
                        : 'Retirar do Fundo'}
                    </h4>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={emergencyDraft}
                      onChange={(e) => {
                        setEmergencyDraft(e.target.value);
                        setEmergencyError(null);
                      }}
                      placeholder="Valor (R$)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    {emergencyError && (
                      <p className="text-[11px] text-[#EF4444]">{emergencyError}</p>
                    )}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEmergencyModalMode(null)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#22C55E] text-[#052E16] text-xs font-bold"
                      >
                        Confirmar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {txModalType && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={handleSaveEntry}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">
                      {txModalType === 'ENTRADA' ? 'Nova Entrada' : 'Nova Saída'} ·{' '}
                      {vault === 'empresa' ? 'Empresa' : 'Pessoal'}
                    </h4>

                    <div>
                      <label className="block text-[11px] text-[#94A3B8] mb-1">
                        Valor (R$)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={txAmount}
                        onChange={(e) => {
                          setTxAmount(e.target.value);
                          setTxError(null);
                        }}
                        placeholder="0,00"
                        className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#94A3B8] mb-1">
                        Descrição / Nome do Cliente
                      </label>
                      <input
                        type="text"
                        value={txDesc}
                        onChange={(e) => setTxDesc(e.target.value)}
                        placeholder="Ex: Venda João Silva"
                        className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>

                    <div>
                      <p className="text-[11px] text-[#94A3B8] mb-1.5">Categoria</p>
                      <div className="flex flex-wrap gap-1.5">
                        {availableCategories.map((cat) => {
                          const selected = txCategory === cat;
                          const isFiadoCat = cat === 'Fiado (A Receber)';
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setTxCategory(cat)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                selected
                                  ? isFiadoCat
                                    ? 'bg-[#3A300F] border-[#FACC15] text-[#FACC15]'
                                    : 'bg-[#142847] border-[#3B82F6] text-white'
                                  : 'bg-[#11161D] border-[#2D394A] text-[#94A3B8]'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {txError && <p className="text-[11px] text-[#EF4444]">{txError}</p>}

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setTxModalType(null)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                          txModalType === 'ENTRADA'
                            ? 'bg-[#22C55E] text-[#052E16]'
                            : 'bg-[#EF4444] text-white'
                        }`}
                      >
                        Salvar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {showTransferModal && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <form
                    onSubmit={handleTransferProfit}
                    className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3"
                  >
                    <h4 className="text-sm font-bold text-white">
                      Transferir Lucro / Pró-labore
                    </h4>
                    <p className="text-[11px] text-[#60A5FA] tabular-nums">
                      Caixa Livre disponível: {formatCurrencyBRL(summary.saldo)}
                    </p>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={transferAmount}
                      onChange={(e) => {
                        setTransferAmount(e.target.value);
                        setTransferError(null);
                      }}
                      placeholder="Valor da transferência (R$)"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm font-mono text-white"
                    />
                    <input
                      type="text"
                      value={transferNote}
                      onChange={(e) => setTransferNote(e.target.value)}
                      placeholder="Observação"
                      className="w-full h-10 px-3 rounded-lg bg-[#11161D] border border-[#2D394A] text-sm text-white"
                    />
                    {transferError && (
                      <p className="text-[11px] text-[#EF4444]">{transferError}</p>
                    )}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowTransferModal(false)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-[#3B82F6] text-white text-xs font-bold"
                      >
                        Transferir
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {deleteTarget && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-4 z-20">
                  <div className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3">
                    <h4 className="text-sm font-bold text-white">Excluir lançamento?</h4>
                    <p className="text-xs text-[#94A3B8]">
                      Deseja remover &quot;{deleteTarget.description || deleteTarget.category}&quot; de{' '}
                      {formatCurrencyBRL(deleteTarget.amount)}?
                    </p>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(null)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteEntry}
                        className="px-4 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {zapPreview && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-4 z-30">
                  <div className="w-full rounded-2xl bg-[#1B2430] border border-[#2D394A] p-4 space-y-3">
                    <h4 className="text-sm font-bold text-white">{zapPreview.title}</h4>
                    <pre className="p-3 rounded-lg bg-[#0D1117] border border-[#273241] text-[11px] font-mono text-[#E6EDF3] whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
                      {zapPreview.text}
                    </pre>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setZapPreview(null)}
                        className="px-3 py-1.5 text-xs text-[#94A3B8]"
                      >
                        Fechar
                      </button>
                      <a
                        href={zapPreview.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Abrir no WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Android gesture bar */}
            <div className="h-5 bg-[#0B0F14] flex items-center justify-center">
              <div className="w-28 h-1 rounded-full bg-[#334155]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Right testing workbench (hidden from regular end users) */}
        {!hideDevChrome && (
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-[#F0F4F8] tracking-tight">
              Simulador Criptográfico Real
            </h2>
            <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed max-w-[62ch]">
              Este preview executa no navegador os mesmos algoritmos SHA-256 e HMAC-SHA256 do
              arquivo <span className="font-mono text-[#E6EDF3]">SecurityManager.kt</span>. Qualquer
              licença gerada aqui destrava tanto o simulador quanto o APK nativo compilado com o
              mesmo <span className="font-mono text-[#E6EDF3]">ANDROID_ID</span>.
            </p>
          </div>

          {/* Hardware ID tester */}
          <div className="rounded-xl bg-[#11161D] border border-[#212936] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#E6EDF3]">
                Simular Settings.Secure.ANDROID_ID
              </h3>
              <span className="text-xs font-mono text-[#8B98A9] tabular-nums">
                Código gerado: {deviceCode}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={androidId}
                onChange={(e) => setAndroidId(e.target.value)}
                aria-label="ANDROID_ID simulado"
                className="flex-1 h-10 px-3 rounded-lg bg-[#0D1117] border border-[#263040] font-mono text-sm text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
              />
              <button
                type="button"
                onClick={handleResetLock}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#2C3748] bg-[#161D27] text-xs font-medium text-[#E6EDF3] hover:bg-[#1F2937] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Testar Bloqueio</span>
              </button>
            </div>

            <div className="pt-3 border-t border-[#212936] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8B98A9]">Tamanho da tela do aparelho</span>
                <span className="font-mono text-[#60A5FA] tabular-nums">
                  {simWidth}dp ·{' '}
                  {simWidth === 320
                    ? 'COMPACT_SMALL'
                    : simWidth === 390
                    ? 'COMPACT'
                    : 'MEDIUM'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { width: 320 as const, label: 'Pequeno (320dp)' },
                    { width: 390 as const, label: 'Padrão (390dp)' },
                    { width: 560 as const, label: 'Dobrável / Tablet (560dp)' },
                  ]
                ).map((preset) => (
                  <button
                    key={preset.width}
                    type="button"
                    onClick={() => setSimWidth(preset.width)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      simWidth === preset.width
                        ? 'bg-[#142847] border-[#3B82F6] text-white'
                        : 'bg-[#0D1117] border-[#263040] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick test flow */}
          <div className="border-t border-[#212936] pt-6 space-y-5">
            <h3 className="text-sm font-semibold text-[#E6EDF3]">Roteiro rápido de validação</h3>

            <ol className="space-y-4 text-sm text-[#94A3B8]">
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#60A5FA] tabular-nums mt-0.5">01.</span>
                <span>
                  Na tela <strong className="text-[#E6EDF3]">Ativação Necessária</strong>, clique{' '}
                  <strong className="text-[#E6EDF3]">5 vezes em menos de 2 segundos</strong> sobre o
                  título principal para abrir o login oculto de administrador.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#60A5FA] tabular-nums mt-0.5">02.</span>
                <span>
                  Informe usuário, senha e confirmação (validados via hash SHA-256, sem texto puro
                  no código Kotlin) para acessar o <strong className="text-[#E6EDF3]">Gerador de Licença</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#60A5FA] tabular-nums mt-0.5">03.</span>
                <span>
                  Cole a mensagem completa do WhatsApp com{' '}
                  <span className="font-mono text-[#E6EDF3]">{deviceCode}</span>. O sanitizador
                  remove a frase extra, espaços e quebras de linha antes de calcular o HMAC-SHA256.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#60A5FA] tabular-nums mt-0.5">04.</span>
                <span>
                  Copie apenas o código gerado, volte para a tela inicial e clique em{' '}
                  <strong className="text-[#E6EDF3]">Desbloquear Aplicativo</strong>. Depois teste
                  os cofres isolados Empresa (Azul) e Pessoal (Verde), Fiado em amarelo com baixa em
                  1 toque e Transferir Lucro / Pró-labore.
                </span>
              </li>
            </ol>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setRoute('activation')}
                className="px-4 py-2 rounded-lg border border-[#2C3748] bg-[#161D27] text-xs font-medium text-[#E6EDF3] hover:bg-[#1F2937] transition-colors"
              >
                Ir para Ativação
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsUnlocked(true);
                  localStorage.setItem(STORAGE_UNLOCKED, 'true');
                  setRoute('dashboard');
                }}
                className="px-4 py-2 rounded-lg border border-[#2C3748] bg-[#161D27] text-xs font-medium text-[#E6EDF3] hover:bg-[#1F2937] transition-colors"
              >
                {isUnlocked ? 'Abrir Painel Financeiro' : 'Pular p/ Painel Financeiro'}
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
