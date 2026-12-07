import { useState } from "react";
import styled from "styled-components";

function Recurring({ recurringTemplates, setActivityPage, categories, profile, onDeleteTemplate }) {
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const p1Name = profile?.personOneName ?? "אלעד";
  const p2Name = profile?.personTwoName ?? "נויה";

  const personLabel = (val) =>
    val === "personOne" ? p1Name : val === "personTwo" ? p2Name : `${p1Name} · ${p2Name}`;

  const getCat = (id) => categories?.find((c) => c.id === id);

  const incomeTemplates  = recurringTemplates.filter((t) => t.type === "income");
  const expenseTemplates = recurringTemplates.filter((t) => t.type === "expense");

  const renderList = (list) =>
    list.map((t) => {
      const cat = getCat(t.category);
      return (
        <Row key={t.id}>
          <RowLeft>
            <Emoji>{cat?.emoji ?? "🔄"}</Emoji>
            <RowInfo>
              <RowTitle>{cat?.label ?? t.category}</RowTitle>
              <RowSub>{personLabel(t.person)}{t.description ? ` • ${t.description}` : ""}</RowSub>
            </RowInfo>
          </RowLeft>
          <RowRight>
            <Amount $type={t.type}>
              {t.type === "expense" ? "-" : "+"}{Number(t.amount).toLocaleString("he-IL")} ₪
            </Amount>
            <Actions>
              <ActionBtn onClick={() => setActivityPage({ page: "edit-recurring", tx: t })}>✎</ActionBtn>
              <ActionBtn $danger onClick={() => setDeleteConfirm(t)}>🗑</ActionBtn>
            </Actions>
          </RowRight>
        </Row>
      );
    });

  return (
    <Page>
      <PageHeader>
        <PageTitle>הוראות קבע</PageTitle>
        <AddBtn onClick={() => setActivityPage("add-recurring")}>+ הוסף</AddBtn>
      </PageHeader>

      {recurringTemplates.length === 0 ? (
        <Empty>
          <EmptyIcon>🔄</EmptyIcon>
          <EmptyText>אין הוראות קבע עדיין</EmptyText>
          <EmptyBtn onClick={() => setActivityPage("add-recurring")}>הוסף ראשונה</EmptyBtn>
        </Empty>
      ) : (
        <>
          {incomeTemplates.length > 0 && (
            <Section>
              <SectionTitle>הכנסות קבועות</SectionTitle>
              <Card>{renderList(incomeTemplates)}</Card>
            </Section>
          )}
          {expenseTemplates.length > 0 && (
            <Section>
              <SectionTitle>הוצאות קבועות</SectionTitle>
              <Card>{renderList(expenseTemplates)}</Card>
            </Section>
          )}
        </>
      )}

      {deleteConfirm && (
        <ModalOverlay onClick={() => setDeleteConfirm(null)}>
          <ConfirmSheet onClick={e => e.stopPropagation()}>
            <ConfirmTitle>למחוק הוראת קבע?</ConfirmTitle>
            <ConfirmSub>פעולה זו לא ניתנת לביטול</ConfirmSub>
            <ConfirmActions>
              <CancelBtn onClick={() => setDeleteConfirm(null)}>ביטול</CancelBtn>
              <DeleteConfirmBtn onClick={() => { onDeleteTemplate(deleteConfirm.id); setDeleteConfirm(null); }}>מחק</DeleteConfirmBtn>
            </ConfirmActions>
          </ConfirmSheet>
        </ModalOverlay>
      )}
    </Page>
  );
}

export default Recurring;

const Page = styled.div`
  padding: 16px 16px 24px;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const PageTitle = styled.div`
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
`;

const AddBtn = styled.button`
  background: linear-gradient(135deg, #7c6cfc, #5b4de8);
  color: white;
  border: none;
  border-radius: var(--radius-pill);
  padding: 8px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 14px rgba(124,108,252,0.4);
`;

const Section = styled.div`
  margin-bottom: 20px;
`;

const SectionTitle = styled.div`
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.08em;
  margin-bottom: 8px;
`;

const Card = styled.div`
  background: var(--card);
  border-radius: var(--radius-card);
  border: 1px solid var(--border);
  overflow: hidden;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);

  &:last-child {
    border-bottom: none;
  }
`;

const RowLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Emoji = styled.div`
  font-size: 22px;
  width: 36px;
  height: 36px;
  background: rgba(255,255,255,0.04);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const RowInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const RowTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
`;

const RowSub = styled.div`
  font-size: 12px;
  color: var(--text-secondary);
`;

const RowRight = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
`;

const Amount = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: ${({ $type }) => $type === "income" ? "var(--teal)" : "var(--rose)"};
  font-family: var(--font-numeric);
`;

const Actions = styled.div`
  display: flex;
  gap: 6px;
`;

const ActionBtn = styled.button`
  background: ${({ $danger }) => $danger ? "var(--rose-dim)" : "var(--violet-dim)"};
  color: ${({ $danger }) => $danger ? "var(--rose)" : "var(--violet)"};
  border: none;
  border-radius: 8px;
  width: 28px;
  height: 28px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: inherit;
`;

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 20px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  opacity: 0.3;
`;

const EmptyText = styled.div`
  font-size: 16px;
  color: var(--text-secondary);
  font-weight: 500;
`;

const EmptyBtn = styled.button`
  background: linear-gradient(135deg, #7c6cfc, #5b4de8);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 0 4px 14px rgba(124,108,252,0.4);
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  z-index: 200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const ConfirmSheet = styled.div`
  background: var(--card);
  border-radius: 20px 20px 0 0;
  padding: 28px 24px 36px;
  width: 100%;
  max-width: 480px;
  border-top: 1px solid var(--border);
`;

const ConfirmTitle = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 8px;
`;

const ConfirmSub = styled.div`
  font-size: 13px;
  color: var(--text-secondary);
  text-align: center;
  margin-bottom: 24px;
`;

const ConfirmActions = styled.div`
  display: flex;
  gap: 12px;
`;

const CancelBtn = styled.button`
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-secondary);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
`;

const DeleteConfirmBtn = styled.button`
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: none;
  background: var(--rose);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
`;
