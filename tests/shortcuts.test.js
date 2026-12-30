/* Pruebas de atajos de teclado y rueda del ratón para escritorio. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { shortcut, wheelForce } from '../src/lib/shortcuts.js';

test('atajos de navegación: izquierda y derecha cambian de jugada', () => {
  assert.equal(shortcut('ArrowLeft', {}), 'prev');
  assert.equal(shortcut('ArrowRight', {}), 'next');
});

test('atajos de acción: espacio, C, V, Enter y Escape', () => {
  assert.equal(shortcut(' ', {}), 'play');
  assert.equal(shortcut('c', {}), 'compare');
  assert.equal(shortcut('C', {}), 'compare');
  assert.equal(shortcut('v', {}), 'vary');
  assert.equal(shortcut('Enter', {}), 'apply');
  assert.equal(shortcut('Escape', {}), 'close');
});

test('con Ctrl, Alt o Meta no se interceptan atajos del navegador', () => {
  assert.equal(shortcut('c', { ctrlKey: true }), null);
  assert.equal(shortcut('ArrowLeft', { altKey: true }), null);
  assert.equal(shortcut(' ', { metaKey: true }), null);
});

test('Ctrl+Z deshace, Ctrl+Shift+Z y Ctrl+Y rehacen', () => {
  assert.equal(shortcut('z', { ctrlKey: true }), 'undo');
  assert.equal(shortcut('Z', { metaKey: true }), 'undo');
  assert.equal(shortcut('z', { ctrlKey: true, shiftKey: true }), 'redo');
  assert.equal(shortcut('y', { ctrlKey: true }), 'redo');
  assert.equal(shortcut('z', { ctrlKey: true, altKey: true }), null);
});

test('teclas desconocidas no hacen nada', () => {
  assert.equal(shortcut('q', {}), null);
  assert.equal(shortcut('F5', {}), null);
});

test('rueda: hacia arriba sube la fuerza y hacia abajo la baja', () => {
  assert.equal(wheelForce(30, -100), 32);
  assert.equal(wheelForce(30, 100), 28);
  assert.equal(wheelForce(30, 0), 30);
});

test('rueda: respeta el mínimo y el máximo de fuerza', () => {
  assert.equal(wheelForce(59, -100), 60);
  assert.equal(wheelForce(13, 100), 12);
  assert.equal(wheelForce(20, -100, 100), 60);
  assert.equal(wheelForce(20, 100, 100), 12);
});
