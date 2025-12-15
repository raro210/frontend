import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';

const ManagePostsList = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]); 

  // 1. 게시물 목록 불러오기
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // 🔑 [핵심 수정 1] 토큰 가져오기 (내 글을 보려면 신분증이 필요함)
        const token = localStorage.getItem('token') || localStorage.getItem('jwtToken');

        if (!token) {
            alert("로그인이 필요합니다.");
            navigate('/auth'); // 로그인 안 했으면 로그인 페이지로 보냄
            return;
        }

        // 🔑 [핵심 수정 2] 주소를 '/api/posts/my'로 변경하고, 헤더에 토큰 추가!
        const response = await axios.get('http://localhost:3000/api/posts/my', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        setPosts(response.data); 
      } catch (error) {
        console.error("게시물 로드 실패:", error);
      }
    };

    fetchPosts();
  }, [navigate]);

  // 2. 게시물 삭제 함수
  const handleDelete = async (postId) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('jwtToken'); 
      
      await axios.delete(`http://localhost:3000/api/posts/${postId}`, {
          headers: { Authorization: `Bearer ${token}` }
      });
      
      // 삭제 후 목록 갱신
      setPosts(posts.filter(post => post.id !== postId));
      alert("게시물이 삭제되었습니다.");
    } catch (error) {
      console.error("게시물 삭제 실패:", error);
      alert("삭제 실패: 본인이 작성한 게시물만 삭제할 수 있습니다.");
    }
  };

  return (
    <Container>
      <Header>
        <Title>나의 재능 게시물 관리</Title>
        <AddButton onClick={() => navigate('/manage/add')}>+ 새 게시물 추가</AddButton>
      </Header>

      {posts.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#888', marginTop: '50px' }}>
          등록된 게시물이 없습니다.
        </p>
      ) : (
        <PostList>
          {posts.map(post => (
            <PostItem key={post.id}>
              <PostContent>
                <PostTitle>{post.title}</PostTitle>
                <p style={{ color: '#666', fontSize: '14px' }}>
                    {post.content ? post.content.substring(0, 50) : ''}...
                </p>
              </PostContent>
              <ButtonGroup>
                {/* ✅ 수정 버튼: 이제 정확한 ID를 들고 수정 페이지로 이동합니다 */}
                <ActionButton onClick={() => navigate(`/manage/edit/${post.id}`)}>
                  수정
                </ActionButton>
                
                <ActionButton delete onClick={() => handleDelete(post.id)}>
                  삭제
                </ActionButton>
              </ButtonGroup>
            </PostItem>
          ))}
        </PostList>
      )}
    </Container>
  );
};

// --- styled-components 정의 (기존 유지) ---

const Container = styled.div`
  max-width: 800px;
  margin: 40px auto;
  padding: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 700;
`;

const AddButton = styled.button`
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background-color: #4f46e5;
  color: #fff;
  font-weight: 600;
`;

const PostList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const PostItem = styled.li`
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;

const PostContent = styled.div`
  flex: 1;
`;

const PostTitle = styled.h2`
  font-size: 18px;
  margin: 0 0 8px;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ActionButton = styled.button`
  padding: 6px 10px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  background-color: ${(props) => (props.delete ? '#f97373' : '#e5e7eb')};
  color: ${(props) => (props.delete ? '#fff' : '#111827')};
  font-size: 14px;
`;

export default ManagePostsList;