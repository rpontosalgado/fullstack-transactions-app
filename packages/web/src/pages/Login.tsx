import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Container, Card, Title, Form, Input, SubmitButton, ErrorMessage, LinkText } from './Login.styles';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch {
      setError('E-mail ou senha inválidos');
    }
  }

  return (
    <Container>
      <Card>
        <Title>Entrar</Title>
        <Form onSubmit={handleSubmit}>
          <Input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <SubmitButton type="submit">Entrar</SubmitButton>
        </Form>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <LinkText>
          Não tem conta? <Link to="/register">Cadastrar</Link>
        </LinkText>
      </Card>
    </Container>
  );
}