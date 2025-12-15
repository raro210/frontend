import React from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import { createGlobalStyle } from 'styled-components'; 
import Header from './components/Header'; 
import { AuthProvider } from './hooks/useAuth';

// --- [Pages Import] ---
import MainPage from './pages/MainPage';
import AuthPage from './pages/AuthPage'; 
import MatchingPage from './pages/MatchingPage'; 
import PostFormPage from './pages/PostFormPage'; 
import ManagePostsList from './pages/ManagePostsList'; 
import ProfileEditPage from './pages/ProfileEditPage'; 
import MyPage from './pages/MyPage'; 
import ChatPage from './pages/ChatPage';

// 1. 전역 스타일 정의
const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0; overflow-x: hidden;
    background-color: #f4f7f6;
    font-family: 'Noto Sans KR', sans-serif;
  }
`;

// 임시 컴포넌트 (나중에 실제 파일로 교체하세요)
const TalentListPage = () => <div style={{padding: '50px', textAlign: 'center'}}><h2>메인 (재능 목록) 페이지</h2><p>다양한 재능 목록을 보여줍니다.</p></div>;

// ProfileDetailPage
const ProfileDetailPage = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    // (임시) 본인 확인 로직 - 실제로는 useAuth() 등으로 확인해야 함
    const isOwner = (userId === '42'); 

    return (
        <div style={{padding: '50px', textAlign: 'center', minHeight: '80vh'}}>
            <h2 style={{color: '#D64560'}}>사용자 프로필 상세 (ID: {userId})</h2>
            <p style={{marginBottom: '30px'}}>여기에 서버에서 불러온 상세 정보가 표시됩니다.</p>
            
            {isOwner ? (
                <button 
                    onClick={() => navigate(`/profile/edit/${userId}`)} 
                    style={{marginTop: '20px', padding: '10px 20px', background: '#00ADB5', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px'}}>
                    프로필 수정하기
                </button>
            ) : (
                <button 
                    onClick={() => navigate(`/chat/${userId}`)} 
                    style={{marginTop: '20px', padding: '10px 20px', background: '#D64560', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px'}}>
                    💬 1:1 대화하기
                </button>
            )}
        </div>
    );
};

function App() {
  return (
    <AuthProvider>
      <GlobalStyle /> 
      <Router>
        <Header />
        <div className="App">
          <Routes>
          
          {/* 1. 기본/인증 경로 */}
          <Route path="/" element={<MainPage />} /> 
          <Route path="/auth" element={<AuthPage />} /> 
          
          {/* 2. 마이페이지 */}
          <Route path="/mypage" element={<MyPage />} />

          {/* 3. 게시물 관리 */}
          <Route path="/manage" element={<ManagePostsList />} />  
          <Route path="/manage/add" element={<PostFormPage />} /> 
          <Route path="/manage/edit/:postId" element={<PostFormPage />} />
          
          {/* 4. 매칭 및 채팅 */}
          <Route path="/talents" element={<TalentListPage />} /> 
          <Route path="/matching" element={<MatchingPage />} /> 
          <Route path="/chat/:userId" element={<ChatPage />} /> {/* 💡 채팅 경로 연결 확인! */}
          
          {/* 5. 프로필 */}
          <Route path="/profile/:userId" element={<ProfileDetailPage />} /> 
          <Route path="/profile/edit/:userId" element={<ProfileEditPage />} />
          
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;