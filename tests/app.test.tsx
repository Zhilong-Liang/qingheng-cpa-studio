import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

describe('QingHeng CPA & Accounting Studio UI Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders custom logo, switches between Intermediate and CPA tracks, and updates mastered count (FR-001, FR-002, FR-012)', () => {
    render(<App />);
    const logo = screen.getByAltText('青衡研习社 Logo');
    expect(logo).toHaveAttribute('src', '/assets/logo.jpg');

    // Toggle mastery on first knowledge point
    const masterBtns = screen.getAllByRole('button', { name: '标记已掌握' });
    fireEvent.click(masterBtns[0]);
    expect(screen.getAllByRole('button', { name: '已掌握' }).length).toBeGreaterThan(0);

    // Switch track to CPA
    fireEvent.click(screen.getByRole('button', { name: 'CPA 专业阶段' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('会计（CPA）');
  });

  it('displays interactive textbook segments and examiner perspective card (FR-003, FR-004)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '课本导学' }));
    const highlightBtn = screen.getByRole('button', {
      name: /长期股权投资的初始投资成本小于投资时应享有被投资单位可辨认净资产公允价值份额/,
    });
    fireEvent.click(highlightBtn);
    expect(screen.getByText('负商誉调增成本并确认营业外收入')).toBeInTheDocument();

    // Summon AI Tutor with segment context
    fireEvent.click(screen.getByRole('button', { name: /就这段问智能老师/ }));
    expect(screen.getByRole('dialog', { name: '青衡智能教师答疑抽屉' })).toBeInTheDocument();
  });

  it('blocks empty submission in practice view and adds wrong answers to mistake book (FR-005, FR-006)', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '练习题库' }));

    // Empty submit should be blocked
    fireEvent.click(screen.getByRole('button', { name: '提交答案' }));
    expect(screen.getByRole('alert')).toHaveTextContent('请先选择一个答案选项');

    // Pick wrong option A on q-acc-1 (correct is C)
    fireEvent.click(screen.getByRole('button', { name: /A\s*900/ }));
    fireEvent.click(screen.getByRole('button', { name: '提交答案' }));
    expect(screen.getByText(/回答有误（已自动收录至错题集）/)).toBeInTheDocument();

    // Navigate to Mistake Book and verify it appears
    fireEvent.click(screen.getByRole('button', { name: /错题集/ }));
    expect(screen.getByText(/错 1 次/)).toBeInTheDocument();
  });
});
