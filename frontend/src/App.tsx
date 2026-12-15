import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { EventList } from './pages/EventList';
import { EventDetail } from './pages/EventDetail';
import { FormBuilder } from './pages/FormBuilder';
import { RegistrationForm } from './pages/RegistrationForm';
import { RegistrationSummary } from './pages/RegistrationSummary';
import { EmailTemplates } from './pages/EmailTemplates';
import { DocTemplates } from './pages/DocTemplates';
import { getEvents } from './api/clientDemo';
import './App.css';

function App() {
  const [currentEvent, setCurrentEvent] = useState<{id: number, name: string} | null>(null);
  const [events, setEvents] = useState<Array<{id: number, name: string}>>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    getEvents()
      .then(data => setEvents(data.map((e: any) => ({ id: e.id, name: e.name }))))
      .catch(console.error);
  }, [refreshKey]);

  // Listen for storage changes from demo client
  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1);
    window.addEventListener('demo-data-changed', handler);
    return () => window.removeEventListener('demo-data-changed', handler);
  }, []);

  return (
    <HashRouter>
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
        <Route path="/event/:eventId/form/new" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <FormBuilder isNewForm />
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
        <Route path="/event/:eventId/emails/new" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <EmailTemplates initialEditorOpen />
          </Layout>
        } />
        <Route path="/event/:eventId/docs" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <DocTemplates />
          </Layout>
        } />
        <Route path="/event/:eventId/docs/new" element={
          <Layout currentEvent={currentEvent} setCurrentEvent={setCurrentEvent} events={events}>
            <DocTemplates initialEditorOpen />
          </Layout>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;