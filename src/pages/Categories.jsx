import { useState, useMemo } from "react";
import styled from "styled-components";
import { isInCycle } from "../utils/monthUtils";

const EMOJI_LIST = ["🛒","🏠","🚗","📚","🤖","🎉","🏥","💊","🛍️","🔔","🏋","💍","🐷","📦","💼","🎁","➕","✈️","🍕","☕","🎮","💅","✂️","🐶","🌿","💡","🎓","🏖️","💳","🎵","📱"];

function Categories({ categories, setCategories, budgets, setBudgets, transactions, selectedMonth, cycleDay = 1 }) {
  const [tab, setTab] = useState("expense");
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [draft, setDraft] = useState({ name: "", emoji: "📦", type: "expense" });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const displayed = categories.filter(c => c.type === tab);

  const spentByCategory = useMemo(() => {
    const monthTx = selectedMonth
      ? transactions.filter(tx => isInCycle(tx.date, selectedMonth, cycleDay))
      : transactions;
    const result = {};
    for (const tx of monthTx) {
      if (tx.type === "expense") result[tx.category] = (result[tx.category] ?? 0) + Number(tx.amount);
    }
    return result;
  }, [transactions, selectedMonth, cycleDay]);

  const getSpent = (catId) => spentByCategory[catId] ?? 0;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("he-IL", { style: "currency", currency: "ILS", maximumFractionDigits: 0 }).format(amount);

  const openAdd = () => {
    setEditingCat(null);
    setDraft({ name: "", emoji: "📦", type: tab });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setDraft({ name: cat.label, emoji: cat.emoji, type: cat.type, budget: budgets[cat.id] ?? "" });
    setShowModal(true);
  };

  const saveCategory = () => {
    if (!draft.name.trim()) return;
    if (editingCat) {
      setCategories(prev => prev.map(c =>
        c.id === editingCat.id
          ? { ...c, label: draft.name.trim(), emoji: draft.emoji, type: draft.type }
          : c
      ));
      if ("budget" in draft) {
        const n = parseFloat(draft.budget);
        if (!isNaN(n) && n > 0) {
          setBudgets(prev => ({ ...prev, [editingCat.id]: n }));
        } else if (draft.budget === "" || (isNaN(n) && draft.budget !== undefined)) {
          setBudgets(prev => { const next = { ...prev }; delete next[editingCat.id]; return next; });
        }
      }
    } else {
      const newId = crypto.randomUUID();
      setCategories(prev => [...prev, { id: newId, label: draft.name.trim(), emoji: draft.emoji, type: draft.type }]);
      if (draft.budget) {
        const n = parseFloat(draft.budget);
        if (n > 0) setBudgets(prev => ({ ...prev, [newId]: n }));
      }
    }
    setShowModal(false);
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    setCategories(prev => prev.filter(c => c.id !== deleteConfirm.id));
    setBudgets(prev => { const next = { ...prev }; delete next[deleteConfirm.id]; return next; });
    setDeleteConfirm(null);
  };

  return (
    <Page>
      <PageHeader>
        <PageTitle>קטגוריות</PageTitle>
        <AddFab onClick={openAdd}>+</AddFab>
      </PageHeader>

      <TabRow>
        <TabBtn $active={tab === "expense"} onClick={() => setTab("expense")}>הוצאות 📉</TabBtn>
        <TabBtn $active={tab === "income"} onClick={() => setTab("income")}>הכנסות 📈</TabBtn>
      </TabRow>

      {tab === "expense" && displayed.length > 0 && (
        <BudgetSummaryBar>
          <BudgetSummaryLabel>סה״כ תקציב חודשי</BudgetSummaryLabel>
          <BudgetSummaryVal>
            {formatCurrency(displayed.reduce((s, c) => s + (budgets[c.id] ?? 0), 0))}
          </BudgetSummaryVal>
        </BudgetSummaryBar>
      )}

      <ListWrapper>
        {displayed.length === 0 && (
          <EmptyState>
            <span style={{ fontSize: 48, marginBottom: 8 }}>🏷️</span>
            <span style={{ color: "#4a5568" }}>אין קטגוריות עדיין</span>
            <AddFirstBtn onClick={openAdd}>+ הוסף קטגוריה</AddFirstBtn>
          </EmptyState>
        )}
        {displayed.map(cat => {
          const spent = getSpent(cat.id);
          const limit = budgets[cat.id];
          const pct = limit ? Math.min(100, (spent / limit) * 100) : 0;
          const status = limit ? (pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok") : null;
          const spentColor =
            status === "over" ? "var(--rose)" :
            status === "warn" ? "#fbbf24" :
            "var(--violet)";

          return (
            <CatCard key={cat.id}>
              <CatMain>
                <CatEmoji>{cat.emoji}</CatEmoji>
                <CatDetails>
                  <CatName>{cat.label}</CatName>
                  {tab === "expense" && (
                    <CatMeta>
                      {spent > 0 ? (
                        <span style={{ color: spentColor }}>
                          {formatCurrency(spent)} {limit ? `/ ${formatCurrency(limit)}` : ""}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>אין הוצאות החודש</span>
                      )}
                    </CatMeta>
                  )}
                  {limit && tab === "expense" && (
                    <MiniBar>
                      <MiniBarFill style={{ width: `${pct}%` }} $status={status} />
                    </MiniBar>
                  )}
                </CatDetails>
                <CatActions>
                  <EditBtn onClick={() => openEdit(cat)}>✏️</EditBtn>
                  <DeleteBtn onClick={() => setDeleteConfirm(cat)}>🗑️</DeleteBtn>
                </CatActions>
              </CatMain>
            </CatCard>
          );
        })}
      </ListWrapper>

      {showModal && (
        <ModalOverlay onClick={() => setShowModal(false)}>
          <ModalSheet onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <span>{editingCat ? "עריכת קטגוריה" : "קטגוריה חדשה"}</span>
              <CloseBtn onClick={() => setShowModal(false)}>✕</CloseBtn>
            </ModalHeader>
            <ModalBody>
              <FieldGroup>
                <FieldLabel>סוג</FieldLabel>
                <TypeRow>
                  {[
                    { val: "expense", label: "הוצאה 📉" },
                    { val: "income",  label: "הכנסה 📈" },
                  ].map(t => (
                    <TypePill
                      key={t.val}
                      $active={draft.type === t.val}
                      $type={t.val}
                      onClick={() => setDraft(d => ({ ...d, type: t.val }))}
                    >
                      {t.label}
                    </TypePill>
                  ))}
                </TypeRow>
              </FieldGroup>

              <FieldGroup>
                <FieldLabel>אמוג׳י</FieldLabel>
                <EmojiCustomRow>
                  <EmojiPreview>{draft.emoji}</EmojiPreview>
                  <EmojiCustomInput
                    placeholder="הקלד אמוג׳י משלך..."
                    value={EMOJI_LIST.includes(draft.emoji) ? "" : draft.emoji}
                    onChange={e => {
                      const raw = e.target.value;
                      if (typeof Intl.Segmenter !== "undefined") {
                        const seg = [...new Intl.Segmenter().segment(raw)];
                        if (seg.length > 0) setDraft(d => ({ ...d, emoji: seg[seg.length - 1].segment }));
                      } else {
                        const chars = [...raw];
                        if (chars.length > 0) setDraft(d => ({ ...d, emoji: chars[chars.length - 1] }));
                      }
                    }}
                  />
                </EmojiCustomRow>
                <EmojiGrid>
                  {EMOJI_LIST.map(em => (
                    <EmojiBtn
                      key={em}
                      $active={draft.emoji === em}
                      onClick={() => setDraft(d => ({ ...d, emoji: em }))}
                    >
                      {em}
                    </EmojiBtn>
                  ))}
                </EmojiGrid>
              </FieldGroup>

              <FieldGroup>
                <FieldLabel>שם קטגוריה</FieldLabel>
                <ModalInput
                  placeholder="לדוגמה: חינוך..."
                  value={draft.name}
                  onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                />
              </FieldGroup>

              {draft.type === "expense" && (
                <FieldGroup>
                  <FieldLabel>גבול תקציב חודשי (₪)</FieldLabel>
                  <ModalInput
                    type="number"
                    placeholder="ללא גבול"
                    value={draft.budget ?? ""}
                    onChange={e => setDraft(d => ({ ...d, budget: e.target.value }))}
                    style={{ direction: "ltr", textAlign: "right" }}
                  />
                </FieldGroup>
              )}
            </ModalBody>
            <ModalFooter>
              <SaveBtn onClick={saveCategory} disabled={!draft.name.trim()}>
                {editingCat ? "שמור שינויים ✓" : "הוסף קטגוריה ✓"}
              </SaveBtn>
            </ModalFooter>
          </ModalSheet>
        </ModalOverlay>
      )}

      {deleteConfirm && (
        <ModalOverlay onClick={() => setDeleteConfirm(null)}>
          <ConfirmSheet onClick={e => e.stopPropagation()}>
            <ConfirmEmoji>{deleteConfirm.emoji}</ConfirmEmoji>
            <ConfirmTitle>למחוק את "{deleteConfirm.label}"?</ConfirmTitle>
            <ConfirmSub>פעולה זו לא ניתנת לביטול</ConfirmSub>
            <ConfirmActions>
              <CancelBtn onClick={() => setDeleteConfirm(null)}>ביטול</CancelBtn>
              <DeleteConfirmBtn onClick={confirmDelete}>מחק</DeleteConfirmBtn>
            </ConfirmActions>
          </ConfirmSheet>
        </ModalOverlay>
      )}
    </Page>
  );
}

export default Categories;

const Page = styled.div`
  padding: 16px 16px 24px;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const PageTitle = styled.div`
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.5px;
`;

const AddFab = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #7c6cfc, #5b4de8);
  color: white;
  font-size: 22px;
  font-weight: 300;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(124,108,252,0.4);
  line-height: 1;
  padding-bottom: 1px;

  &:active { transform: scale(0.9); }
`;

const TabRow = styled.div`
  display: flex;
  background: var(--card);
  border-radius: 14px;
  padding: 4px;
  margin-bottom: 16px;
  border: 1px solid var(--border);
`;

const TabBtn = styled.button`
  flex: 1;
  padding: 9px 0;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.18s;
  background: ${({ $active }) => $active ? "linear-gradient(135deg, #7c6cfc, #5b4de8)" : "transparent"};
  color: ${({ $active }) => $active ? "white" : "var(--text-muted)"};
  box-shadow: ${({ $active }) => $active ? "0 4px 12px rgba(0,0,0,0.3)" : "none"};
`;

const ListWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  gap: 8px;
`;

const AddFirstBtn = styled.button`
  margin-top: 12px;
  padding: 10px 20px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #7c6cfc, #5b4de8);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
`;

const CatCard = styled.div`
  background: var(--card);
  border-radius: 16px;
  padding: 14px;
  border: 1px solid var(--border);
`;

const CatMain = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CatEmoji = styled.div`
  font-size: 28px;
  flex-shrink: 0;
`;

const CatDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const CatName = styled.div`
  font-weight: 600;
  font-size: 15px;
  color: var(--text-primary);
`;

const CatMeta = styled.div`
  font-size: 12px;
  margin-top: 2px;
  font-family: var(--font-numeric);
`;

const MiniBar = styled.div`
  height: 3px;
  background: var(--bg);
  border-radius: 3px;
  overflow: hidden;
  margin-top: 6px;
`;

const MiniBarFill = styled.div`
  height: 100%;
  background: ${({ $status }) =>
    $status === "over" ? "linear-gradient(90deg, var(--rose), #c41b5b)" :
    $status === "warn" ? "linear-gradient(90deg, #fbbf24, #f59e0b)" :
    "linear-gradient(90deg, var(--violet), #5b4de8)"};
  border-radius: 3px;
  transition: width 0.4s ease;
`;

const CatActions = styled.div`
  display: flex;
  gap: 6px;
  flex-shrink: 0;
`;

const EditBtn = styled.button`
  background: rgba(255,255,255,0.05);
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DeleteBtn = styled.button`
  background: var(--rose-dim);
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.75);
  z-index: 500;
  display: flex;
  align-items: flex-end;
`;

const ModalSheet = styled.div`
  background: var(--card);
  border-radius: 24px 24px 0 0;
  width: 100%;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--border-accent);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px 12px;
  font-weight: 700;
  font-size: 17px;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border);
`;

const CloseBtn = styled.button`
  background: rgba(255,255,255,0.06);
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: inherit;
`;

const ModalBody = styled.div`
  overflow-y: auto;
  padding: 16px 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FieldGroup = styled.div``;

const FieldLabel = styled.div`
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.08em;
  margin-bottom: 8px;
`;

const TypeRow = styled.div`
  display: flex;
  gap: 8px;
`;

const TypePill = styled.button`
  flex: 1;
  padding: 10px 0;
  border: 1.5px solid ${({ $active }) => $active ? "var(--violet)" : "var(--border)"};
  border-radius: 12px;
  background: ${({ $active }) => $active ? "var(--violet-dim)" : "var(--card-elevated)"};
  color: ${({ $active }) => $active ? "var(--violet)" : "var(--text-muted)"};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
`;

const EmojiCustomRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
`;

const EmojiPreview = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--violet-dim);
  border: 1.5px solid var(--violet);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
`;

const EmojiCustomInput = styled.input`
  flex: 1;
  padding: 10px 12px;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  font-size: 20px;
  font-family: inherit;
  background: var(--card-elevated);
  color: var(--text-primary);
  outline: none;
  text-align: right;

  &::placeholder { font-size: 13px; color: var(--text-muted); }
  &:focus { border-color: var(--violet); }
`;

const EmojiGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const EmojiBtn = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1.5px solid ${({ $active }) => $active ? "var(--violet)" : "var(--border)"};
  background: ${({ $active }) => $active ? "var(--violet-dim)" : "var(--card-elevated)"};
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.12s;

  &:active { transform: scale(0.9); }
`;

const ModalInput = styled.input`
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  background: var(--card-elevated);
  color: var(--text-primary);
  font-size: 15px;
  font-family: inherit;
  outline: none;
  text-align: right;

  &::placeholder { color: var(--text-muted); }
  &:focus { border-color: var(--violet); }
`;

const ModalFooter = styled.div`
  padding: 14px 20px calc(14px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
`;

const SaveBtn = styled.button`
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #7c6cfc, #5b4de8);
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 20px rgba(124,108,252,0.4);
  opacity: ${({ disabled }) => disabled ? 0.5 : 1};
`;

const ConfirmSheet = styled.div`
  background: var(--card);
  border-radius: 24px 24px 0 0;
  width: 100%;
  padding: 28px 24px calc(28px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-top: 1px solid rgba(255,79,139,0.15);
`;

const ConfirmEmoji = styled.div`
  font-size: 48px;
  margin-bottom: 12px;
`;

const ConfirmTitle = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
`;

const ConfirmSub = styled.div`
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 24px;
`;

const ConfirmActions = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
`;

const CancelBtn = styled.button`
  flex: 1;
  padding: 13px;
  border: 1.5px solid var(--border);
  border-radius: 14px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
`;

const DeleteConfirmBtn = styled.button`
  flex: 1;
  padding: 13px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--rose), #c41b5b);
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 16px rgba(255,79,139,0.3);
`;

const BudgetSummaryBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--violet-dim);
  border: 1px solid var(--border-accent);
  border-radius: 14px;
  padding: 12px 16px;
  margin-bottom: 14px;
`;

const BudgetSummaryLabel = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
`;

const BudgetSummaryVal = styled.div`
  font-size: 20px;
  font-weight: 800;
  color: var(--violet);
  font-family: var(--font-numeric);
`;
