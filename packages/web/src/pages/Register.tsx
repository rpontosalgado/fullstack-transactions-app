import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Container, Card, Title, Form, Input, SubmitButton, ErrorMessage, LinkText } from './Register.styles';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, cpf.replace(/\D/g, ''), password);
      navigate('/');
    } catch {
      setError('Falha no cadastro. O e-mail pode já estar em uso.');
    }
  }

  return (
    <Container>
      <Card>
        <Title>Cadastrar</Title>
        <Form onSubmit={handleSubmit}>
          <Input type="text" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input type="text" placeholder="CPF (11 dígitos)" value={cpf} onChange={(e) => setCpf(e.target.value)} required maxLength={14} />
          <Input type="password" placeholder="Senha (mínimo 6 caracteres)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          <SubmitButton type="submit">Cadastrar</SubmitButton>
        </Form>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <LinkText>
          Já tem conta? <Link to="/login">Entrar</Link>
        </LinkText>
      </Card>
    </Container>
  );
}