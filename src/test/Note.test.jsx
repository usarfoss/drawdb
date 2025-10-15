import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Note from '../components/EditorCanvas/Note';
import { NotesContext } from '../context/NotesContext';

const mockNote = {
  id: 'note-1',
  content: 'Test Note',
  position: { x: 100, y: 100 },
};

const mockNotesContext = {
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
};

describe('Note Component', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
  });

  it('renders note content correctly', () => {
    render(
      <NotesContext.Provider value={mockNotesContext}>
        <Note note={mockNote} />
      </NotesContext.Provider>
    );

    expect(screen.getByText('Test Note')).toBeInTheDocument();
  });

  it('positions note correctly based on props', () => {
    const { container } = render(
      <NotesContext.Provider value={mockNotesContext}>
        <Note note={mockNote} />
      </NotesContext.Provider>
    );

    const noteElement = container.firstChild;
    expect(noteElement).toHaveStyle({
      transform: 'translate(100px, 100px)',
    });
  });
});