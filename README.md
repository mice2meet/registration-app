# Event Registration Platform

A customizable event registration platform for creating events, designing drag-and-drop registration forms with conditional logic, managing paid/free registration types, and generating dynamic documents.

## Live Demo
**https://mice2meet.github.io/registration-app/**

## Features
- Multiple events
- Registration forms per event
- Drag-and-drop form builder (headings, images, fields)
- Conditional logic (show/hide fields based on answers)
- Registration types: Paid & Free
- Summary page after registration
- Privacy policy & terms checkboxes
- Visual branding (colors, fonts, shapes, buttons)
- Custom email domains per event
- Email templates (auto & manual)
- Dynamic documents: certificates, badges, QR codes, receipts/invoices

## Demo Mode
This hosted demo runs entirely in-browser (localStorage + sample data). Your changes stay in your browser and are not shared.

Open the live link, create an event, build a form, and try registering.

## Run Locally (full version with backend)
``
cd backend && npm install && npx prisma migrate dev && node server.js
cd ../frontend && npm install && npm run dev
``
Open http://localhost:5173
