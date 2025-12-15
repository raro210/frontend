import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom'; // 💡 useParams 추가
import { useAuth } from '../hooks/useAuth';

// --- 스타일 정의 ---
const Container = styled.div`
  padding: 40px 20px;
  max-width: 800px;
  margin: 0 auto;
`;

const Title = styled.h2`
  color: #333;
  margin-bottom: 20px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Input = styled.input`
  padding: 15px;
  font-size: 1.1em;
  border: 1px solid #ddd;
  border-radius: 8px;
  &:focus { outline: none; border-color: #00ADB5; }
`;

const TextArea = styled.textarea`
  padding: 15px;
  font-size: 1.1em;
  border: 1px solid #ddd;
  border-radius: 8px;
  min-height: 300px;
  resize: vertical;
  &:focus { outline: none; border-color: #00ADB5; }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 12px 25px;
  font-size: 1em;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background-color: ${props => props.cancel ? '#ccc' : '#00ADB5'};
  color: white;
  &:hover {
    background-color: ${props => props.cancel ? '#bbb' : '#008891'};
  }
`;

// --- 컴포넌트 ---
const PostFormPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  
  // 💡 URL 파라미터에서 postId 가져오기 (수정 모드인지 확인용)
  const { postId } = useParams();
  
  // 💡 수정 모드 여부 판단 (postId가 있으면 true)
  const isEditMode = Boolean(postId);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  // 💡 [추가됨] 컴포넌트가 열릴 때 수정 모드라면 기존 데이터 불러오기
  useEffect(() => {
    if (isEditMode) {
      const fetchPost = async () => {
        try {
          const response = await axios.get(`http://localhost:3000/api/posts/${postId}`);
          // 서버에서 받아온 데이터로 input 채우기
          setTitle(response.data.title);
          setContent(response.data.content);
        } catch (error) {
          console.error("게시물 불러오기 실패:", error);
          alert("게시물 정보를 불러올 수 없습니다.");
          navigate('/manage'); // 실패 시 목록으로 튕겨내기
        }
      };
      fetchPost();
    }
  }, [isEditMode, postId, navigate]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
        alert("로그인이 필요합니다.");
        return;
    }

    try {
        if (isEditMode) {
            // 💡 수정 모드일 때: PUT 요청 보내기
            await axios.put(`http://localhost:3000/api/posts/${postId}`, 
                { title, content }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("게시물이 수정되었습니다!");
        } else {
            // 💡 작성 모드일 때: POST 요청 보내기 (기존 로직)
            await axios.post('http://localhost:3000/api/posts', 
                { title, content }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("게시물이 등록되었습니다!");
        }

        navigate('/manage'); // 목록 페이지로 이동

    } catch (error) {
        console.error("전송 실패:", error);
        alert(isEditMode ? "수정에 실패했습니다." : "등록에 실패했습니다.");
    }
  };

  return (
    <Container>
      {/* 💡 제목을 상황에 맞게 변경 */}
      <Title>{isEditMode ? '게시물 수정' : '새 게시물 작성'}</Title>
      
      <Form onSubmit={handleSubmit}>
        <Input 
            placeholder="제목을 입력하세요" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
        />
        <TextArea 
            placeholder="내용을 입력하세요 (재능 소개, 포트폴리오 등)" 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
        />
        
        <ButtonGroup>
            <Button type="button" cancel onClick={() => navigate(-1)}>취소</Button>
            {/* 💡 버튼 텍스트도 상황에 맞게 변경 */}
            <Button type="submit">{isEditMode ? '수정완료' : '등록하기'}</Button>
        </ButtonGroup>
      </Form>
    </Container>
  );
};

export default PostFormPage;