import React from 'react';
import styled from 'styled-components';
import { Link, NavLink, useNavigate } from 'react-router-dom'; 
import { useAuth } from '../hooks/useAuth'; 

const NavContainer = styled.header`
  width: 100%;
  background-color: #ffffff;
  border-bottom: 1px solid #eee;
  padding: 15px 30px; /* PC 기본 패딩 */
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

  /* 모바일 규격 (768px 이하) */
  @media (max-width: 768px) {
    padding: 10px 15px;
    align-items: flex-start; 
    flex-wrap: wrap; 
  }
`;

const Logo = styled(Link)`
  font-size: 1.5em; /* PC 기본 */
  font-weight: bold;
  color: #D64560;
  text-decoration: none;
  
  @media (max-width: 768px) {
    font-size: 1.2em;
    margin-right: auto;
    padding-top: 5px;
  }
`;

const NavMenu = styled.nav`
  display: flex;
  gap: 20px; /* PC 간격 */
  align-items: center;

  @media (max-width: 768px) {
    gap: 8px; 
    font-size: 0.9em; 
    flex-wrap: wrap; 
    justify-content: flex-end;
  }
`;

const StyledNavLink = styled(NavLink)`
  color: #555;
  text-decoration: none;
  font-size: 1em; /* PC 기본 */
  padding: 5px 0;
  transition: color 0.2s;

  &:hover {
    color: #D64560;
  }
  
  &.active {
    font-weight: bold;
    color: #D64560;
    border-bottom: 2px solid #D64560;
  }

  @media (max-width: 768px) {
    font-size: 0.85em;
    padding: 2px 5px;
  }
`;

const AuthButton = styled.button`
  background-color: #D64560;
  color: white;
  padding: 8px 15px; /* PC 기본 */
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1em;
  transition: background-color 0.2s;
  margin-left: 10px;

  &:hover {
    background-color: #B23A50;
  }

  @media (max-width: 768px) {
    padding: 5px 10px;
    font-size: 0.85em;
    margin-left: 5px;
  }
`;

const Header = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    alert('로그아웃 되었습니다.');
    navigate('/'); 
  };

  return (
    <NavContainer>
      <Logo to="/">만남도 재능</Logo>
      <NavMenu>
        
        <StyledNavLink to="/">메인</StyledNavLink>
        <StyledNavLink to="/manage">게시물</StyledNavLink>
        <StyledNavLink to="/matching">매칭</StyledNavLink>
        
        {isAuthenticated ? (
          // 로그인 상태: 마이페이지 & 로그아웃 표시
          <>
            <StyledNavLink to="/mypage">마이페이지</StyledNavLink>
            <AuthButton onClick={handleLogout}>
              로그아웃
            </AuthButton>
          </>
        ) : (
          // 로그아웃 상태: 로그인 & 회원가입 버튼 표시
          <>
            <StyledNavLink to="/auth">로그인</StyledNavLink>
            <AuthButton onClick={() => navigate('/auth?mode=register')}>
              회원가입
            </AuthButton>
          </>
        )}
      </NavMenu>
    </NavContainer>
  );
};

export default Header;