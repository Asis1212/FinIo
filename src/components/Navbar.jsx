import styled from 'styled-components'

const HomeIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
    <path d="M9 21V12h6v9" />
  </svg>
)

const HistoryIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 15" />
  </svg>
)

const RecurringIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
)

const CategoriesIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
)

const NAV_ITEMS = [
  { val: "dashboard",  label: "בית",      Icon: HomeIcon },
  { val: "history",    label: "היסטוריה", Icon: HistoryIcon },
  { val: "recurring",  label: "קבוע",     Icon: RecurringIcon },
  { val: "categories", label: "קטגוריות", Icon: CategoriesIcon },
]

function Navbar({activePage, onPageChange}) {
  const renderNavItem = (item) => (
    <NavButton
      key={item.val}
      $active={activePage === item.val}
      onClick={() => onPageChange(item.val)}
    >
      <BtnIcon $active={activePage === item.val}><item.Icon /></BtnIcon>
      <BtnLabel $active={activePage === item.val}>{item.label}</BtnLabel>
      {activePage === item.val && <ActiveBar />}
    </NavButton>
  )

  return (
    <Container>
      {NAV_ITEMS.slice(0, 2).map(renderNavItem)}

      <AddButtonWrapper>
        <AddButton
          $active={activePage === "add"}
          onClick={() => onPageChange("add")}
        >
          <AddCross $active={activePage === "add"}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </AddCross>
        </AddButton>
        <BtnLabel $active={activePage === "add"} style={{ marginTop: 5 }}>הוסף</BtnLabel>
      </AddButtonWrapper>

      {NAV_ITEMS.slice(2, 4).map(renderNavItem)}
    </Container>
  )
}

export default Navbar;

const Container = styled.div`
  flex-shrink: 0;
  background: rgba(7,9,15,0.92);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-top: 1px solid rgba(124,108,252,0.1);
  display: flex;
  align-items: center;
  box-shadow: 0 -8px 40px rgba(0,0,0,0.5);
  padding-bottom: env(safe-area-inset-bottom);
  height: 64px;
`;

const NavButton = styled.button`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  border: none;
  padding-block: 8px;
  cursor: pointer;
  font-family: inherit;
  background: transparent;
  border-radius: 12px;
  margin: 6px 2px;
  transition: background 0.15s;
  position: relative;

  &:active {
    background: var(--violet-dim);
    transform: scale(0.95);
  }
`;

const ActiveBar = styled.div`
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  border-radius: 2px;
  background: var(--violet);
  box-shadow: 0 0 8px var(--violet-glow);
`;

const AddButtonWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  top: -15px;
`;

const AddButton = styled.button`
  width: 52px;
  height: 52px;
  border-radius: 16px;
  border: none;
  background: ${({ $active }) =>
    $active
      ? "linear-gradient(145deg, #9d94ff, #7c6cfc)"
      : "linear-gradient(145deg, #7c6cfc, #5b4de8)"};
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(124,108,252,0.55), inset 0 1px 0 rgba(255,255,255,0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s, box-shadow 0.15s;

  &:active {
    transform: scale(0.9);
    box-shadow: 0 3px 10px rgba(124,108,252,0.4);
  }
`;

const AddCross = styled.span`
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const BtnIcon = styled.span`
  color: ${({ $active }) => $active ? "var(--violet)" : "var(--text-muted)"};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
`;

const BtnLabel = styled.span`
  font-size: 10px;
  font-weight: ${({ $active }) => $active ? 700 : 400};
  color: ${({ $active }) => $active ? "var(--violet)" : "var(--text-muted)"};
  transition: color 0.2s;
`;
