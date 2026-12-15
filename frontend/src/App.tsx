import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { EventList } from './pages/EventList';
import { EventDetail } from './pages/EventDetail';
import { FormBuilder } from './pages/FormBuilder';
import { RegistrationForm } from './pages/RegistrationForm';
import { RegistrationSummary } from './pages/RegistrationSummary';
import { EmailTemplates } from './pages/EmailTemplates';
import { DocTemplates } from './pages/DocTemplates';
import './App.css';

function App() {
  const [currentEvent, setCurrentEvent] = useState<{id: number, name: string} | null>(null);
  const [events, setEvents] = useState<Array<{id: number, name: string}>>([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/events')
      .then(r => r.json())
      .then(data => setEvents(data))
      .catch(console.error);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <EventList events={events} onSelect={setCurrentEvent} />
          </Layout>
        } />
        <Route path="/event/:eventId" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <EventDetail />
          </Layout>
        } />
        <Route path="/event/:eventId/form/:formId/build" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <FormBuilder />
          </Layout>
        } />
        <Route path="/event/:eventId/form/:formId/register" element={
          <RegistrationForm />
        } />
        <Route path="/event/:eventId/form/:formId/summary" element={
          <RegistrationSummary />
        } />
        <Route path="/event/:eventId/emails" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <EmailTemplates />
          </Layout>
        } />
        <Route path="/event/:eventId/docs" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <DocTemplates />
          </Layout>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;