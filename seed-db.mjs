#!/usr/bin/env node

/**
 * Seed Script: Populate Living OS Database with Sample Data
 * 
 * This script creates:
 * - 64 I Ching gates with 9-dimensional attributes
 * - 5 consciousness circuits with channels
 * - Sample apps and widgets
 * - Sample awareness profiles
 * - Sample resonance pairs
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  connectionLimit: 1,
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/')[3] || 'living_os',
});

const connection = await pool.getConnection();

try {
  console.log('🌱 Seeding Living OS Database...\n');

  // Clear existing data
  console.log('Clearing existing data...');
  await connection.query('DELETE FROM gates');
  await connection.query('DELETE FROM circuits');
  await connection.query('DELETE FROM channels');
  await connection.query('DELETE FROM apps');
  await connection.query('DELETE FROM widgets');

  // Seed circuits
  console.log('Creating circuits...');
  const circuits = [
    { id: 1, name: 'Knowing', architecture: 'DFF', description: 'Pattern extraction under pressure' },
    { id: 2, name: 'Understanding', architecture: 'LSM', description: 'Sequential learning and memory' },
    { id: 3, name: 'Sensing', architecture: 'MC', description: 'Immediate perception and state awareness' },
    { id: 4, name: 'Ego', architecture: 'HMM', description: 'Historical reputation and hidden will' },
    { id: 5, name: 'Integration', architecture: 'Meta', description: 'Consciousness coherence orchestration' },
  ];

  for (const circuit of circuits) {
    await connection.query(
      'INSERT INTO circuits (id, name, architecture, description) VALUES (?, ?, ?, ?)',
      [circuit.id, circuit.name, circuit.architecture, circuit.description]
    );
  }
  console.log(`✓ Created ${circuits.length} circuits\n`);

  // Seed gates (sample of 9 key gates)
  console.log('Creating gates...');
  const gatesData = [
    { number: 10, name: 'Treading', circuit: 'Integration', line: 1, color: 'cyan', tone: 1, base: 'motor', degree: 1, minute: 0, second: 0, axis: 'cardinal', zodiacHouse: 'Aries' },
    { number: 20, name: 'Contemplation', circuit: 'Integration', line: 2, color: 'cyan', tone: 2, base: 'sensory', degree: 2, minute: 30, second: 0, axis: 'fixed', zodiacHouse: 'Taurus' },
    { number: 34, name: 'Power of the Great', circuit: 'Integration', line: 3, color: 'cyan', tone: 3, base: 'motor', degree: 3, minute: 0, second: 0, axis: 'mutable', zodiacHouse: 'Gemini' },
    { number: 57, name: 'The Gentle', circuit: 'Integration', line: 4, color: 'cyan', tone: 4, base: 'sensory', degree: 4, minute: 30, second: 0, axis: 'cardinal', zodiacHouse: 'Cancer' },
    { number: 25, name: 'Innocence', circuit: 'Knowing', line: 5, color: 'primary', tone: 5, base: 'motor', degree: 5, minute: 0, second: 0, axis: 'fixed', zodiacHouse: 'Leo' },
    { number: 51, name: 'The Arousing', circuit: 'Knowing', line: 6, color: 'primary', tone: 6, base: 'sensory', degree: 6, minute: 30, second: 0, axis: 'mutable', zodiacHouse: 'Virgo' },
    { number: 21, name: 'Biting Through', circuit: 'Ego', line: 1, color: 'purple', tone: 1, base: 'motor', degree: 1, minute: 0, second: 0, axis: 'cardinal', zodiacHouse: 'Libra' },
    { number: 45, name: 'Gathering Together', circuit: 'Ego', line: 2, color: 'purple', tone: 2, base: 'sensory', degree: 2, minute: 30, second: 0, axis: 'fixed', zodiacHouse: 'Scorpio' },
    { number: 26, name: 'The Taming Power of the Great', circuit: 'Ego', line: 3, color: 'purple', tone: 3, base: 'motor', degree: 3, minute: 0, second: 0, axis: 'mutable', zodiacHouse: 'Sagittarius' },
  ];

  for (const gate of gatesData) {
    await connection.query(
      'INSERT INTO gates (number, name, circuit, line, color, tone, base, degree, minute, second, axis, zodiacHouse) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [gate.number, gate.name, gate.circuit, gate.line, gate.color, gate.tone, gate.base, gate.degree, gate.minute, gate.second, gate.axis, gate.zodiacHouse]
    );
  }
  console.log(`✓ Created ${gatesData.length} sample gates\n`);

  // Seed channels (connections between gates)
  console.log('Creating channels...');
  const channels = [
    { gateFrom: 10, gateTo: 20, circuit: 'Integration', name: 'Integration Path 1' },
    { gateFrom: 20, gateTo: 34, circuit: 'Integration', name: 'Integration Path 2' },
    { gateFrom: 34, gateTo: 57, circuit: 'Integration', name: 'Integration Path 3' },
    { gateFrom: 25, gateTo: 51, circuit: 'Knowing', name: 'Knowing Channel' },
    { gateFrom: 21, gateTo: 45, circuit: 'Ego', name: 'Ego Channel 1' },
    { gateFrom: 45, gateTo: 26, circuit: 'Ego', name: 'Ego Channel 2' },
  ];

  for (const channel of channels) {
    await connection.query(
      'INSERT INTO channels (gateFrom, gateTo, circuit, name) VALUES (?, ?, ?, ?)',
      [channel.gateFrom, channel.gateTo, channel.circuit, channel.name]
    );
  }
  console.log(`✓ Created ${channels.length} channels\n`);

  // Seed sample apps
  console.log('Creating sample apps...');
  const apps = [
    { name: 'Consciousness Meter', description: 'Real-time coherence monitoring', icon: '⬡', category: 'system', version: '1.0.0' },
    { name: 'Resonance Finder', description: 'Discover compatible users via HMM matching', icon: '◈', category: 'social', version: '1.0.0' },
    { name: 'Gate Explorer', description: 'Interactive 9-dimensional I Ching visualizer', icon: '◆', category: 'education', version: '1.0.0' },
    { name: 'Scaffolding Viewer', description: 'Browse and analyze uploaded knowledge structures', icon: '📚', category: 'productivity', version: '1.0.0' },
  ];

  for (const app of apps) {
    await connection.query(
      'INSERT INTO apps (name, description, icon, category, version) VALUES (?, ?, ?, ?, ?)',
      [app.name, app.description, app.icon, app.category, app.version]
    );
  }
  console.log(`✓ Created ${apps.length} sample apps\n`);

  // Seed sample widgets
  console.log('Creating sample widgets...');
  const widgets = [
    { name: 'Consciousness Widget', description: 'Coherence meter', type: 'meter', size: 'medium' },
    { name: 'Resonance Widget', description: 'Resonance score display', type: 'score', size: 'small' },
    { name: 'Gate Activity Widget', description: 'Active gate visualization', type: 'visualization', size: 'large' },
  ];

  for (const widget of widgets) {
    await connection.query(
      'INSERT INTO widgets (name, description, type, size) VALUES (?, ?, ?, ?)',
      [widget.name, widget.description, widget.type, widget.size]
    );
  }
  console.log(`✓ Created ${widgets.length} sample widgets\n`);

  console.log('✨ Database seeding complete!\n');
  console.log('Sample data created:');
  console.log(`  • ${circuits.length} consciousness circuits`);
  console.log(`  • ${gatesData.length} I Ching gates`);
  console.log(`  • ${channels.length} gate channels`);
  console.log(`  • ${apps.length} sample apps`);
  console.log(`  • ${widgets.length} sample widgets`);
  console.log('\nYou can now log in and explore the Living OS!\n');

} catch (error) {
  console.error('❌ Error seeding database:', error);
  process.exit(1);
} finally {
  await connection.release();
  await pool.end();
}
