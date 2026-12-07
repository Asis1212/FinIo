import styled, { keyframes } from "styled-components";
import iconImg from "../assets/icon.png";

function Header({ cards, onProfileClick }) {
  const balance = cards[2];
  const isPositive = balance.val >= 0;

  return (
    <HeaderContainer>
      <MeshBg />
      <GlowLeft $positive={isPositive} />
      <GlowRight />

      <HeaderTop>
        <LogoGroup>
          <LogoIcon>
            <img src={iconImg} alt="Finio" width="32" height="32" style={{ borderRadius: 9, display: "block" }} />
          </LogoIcon>
          <TitleGroup>
            <AppName>Finio</AppName>
            <SubTitle>תקציב משפחתי</SubTitle>
          </TitleGroup>
        </LogoGroup>
        <ProfileBtn onClick={onProfileClick}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </ProfileBtn>
      </HeaderTop>

      <BalanceSection>
        <BalanceLabel>מאזן חודשי</BalanceLabel>
        <BalanceValue $positive={isPositive}>
          {isPositive ? "+" : ""}{balance.val.toLocaleString("he-IL")}
          <BalanceCurrency> ₪</BalanceCurrency>
        </BalanceValue>
      </BalanceSection>

      <StatsRow>
        <StatChip>
          <StatDot $color="var(--teal)" />
          <StatContent>
            <StatAmount $color="var(--teal)">{cards[0].val.toLocaleString("he-IL")} ₪</StatAmount>
            <StatLabel>הכנסות</StatLabel>
          </StatContent>
        </StatChip>
        <StatDivider />
        <StatChip>
          <StatDot $color="var(--rose)" />
          <StatContent>
            <StatAmount $color="var(--rose)">{cards[1].val.toLocaleString("he-IL")} ₪</StatAmount>
            <StatLabel>הוצאות</StatLabel>
          </StatContent>
        </StatChip>
      </StatsRow>
    </HeaderContainer>
  );
}

export default Header;

const meshShift = keyframes`
  0%   { transform: translate(0, 0) rotate(0deg); }
  50%  { transform: translate(-10px, 8px) rotate(3deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
`;

const HeaderContainer = styled.div`
  background: var(--surface);
  padding: 52px 20px 22px;
  border-radius: 0 0 28px 28px;
  box-shadow: 0 12px 48px rgba(0,0,0,0.6);
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid rgba(124,108,252,0.12);
`;

const MeshBg = styled.div`
  position: absolute;
  inset: -40px;
  background:
    radial-gradient(ellipse 60% 40% at 20% 30%, rgba(124,108,252,0.09) 0%, transparent 70%),
    radial-gradient(ellipse 50% 50% at 80% 10%, rgba(0,229,180,0.07) 0%, transparent 70%),
    radial-gradient(ellipse 40% 60% at 60% 80%, rgba(255,79,139,0.06) 0%, transparent 70%);
  animation: ${meshShift} 12s ease-in-out infinite;
  pointer-events: none;
`;

const GlowLeft = styled.div`
  position: absolute;
  top: -40px;
  right: -20px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: ${({ $positive }) =>
    $positive
      ? "radial-gradient(circle, rgba(0,229,180,0.11) 0%, transparent 70%)"
      : "radial-gradient(circle, rgba(255,79,139,0.11) 0%, transparent 70%)"};
  pointer-events: none;
`;

const GlowRight = styled.div`
  position: absolute;
  bottom: -30px;
  left: -20px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(124,108,252,0.1) 0%, transparent 70%);
  pointer-events: none;
`;

const ProfileBtn = styled.button`
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  color: var(--text-secondary);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, border-color 0.15s;
  flex-shrink: 0;

  &:active {
    background: var(--violet-dim);
    border-color: var(--border-accent);
    color: var(--text-primary);
  }
`;

const HeaderTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
  position: relative;
  z-index: 1;
`;

const LogoGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const LogoIcon = styled.div`
  filter: drop-shadow(0 4px 14px rgba(124,108,252,0.45));
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

const AppName = styled.div`
  font-size: 22px;
  font-weight: 900;
  color: var(--text-primary);
  letter-spacing: 0.3px;
  line-height: 1.1;
  font-family: var(--font-numeric);
`;

const SubTitle = styled.div`
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 400;
`;

const BalanceSection = styled.div`
  text-align: center;
  padding: 4px 0 20px;
  position: relative;
  z-index: 1;
`;

const BalanceLabel = styled.div`
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
`;

const BalanceValue = styled.div`
  font-size: 48px;
  font-weight: 900;
  letter-spacing: -2.5px;
  line-height: 1;
  font-family: var(--font-numeric);
  color: ${({ $positive }) => $positive ? "var(--teal)" : "var(--rose)"};
  filter: drop-shadow(0 0 24px ${({ $positive }) =>
    $positive ? "rgba(0,229,180,0.4)" : "rgba(255,79,139,0.4)"});
`;

const BalanceCurrency = styled.span`
  font-size: 24px;
  font-weight: 500;
  letter-spacing: 0;
  opacity: 0.6;
`;

const StatsRow = styled.div`
  display: flex;
  align-items: stretch;
  background: rgba(255,255,255,0.03);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: 16px;
  border: 1px solid var(--border);
  overflow: hidden;
  position: relative;
  z-index: 1;
`;

const StatChip = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
`;

const StatDivider = styled.div`
  width: 1px;
  background: var(--border);
  align-self: stretch;
`;

const StatDot = styled.div`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  flex-shrink: 0;
  box-shadow: 0 0 8px ${({ $color }) => $color};
`;

const StatContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const StatAmount = styled.div`
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: ${({ $color }) => $color};
  font-family: var(--font-numeric);
`;

const StatLabel = styled.div`
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 400;
`;
