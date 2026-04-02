import { Category, Question } from './types';

export const generateQuestions = (category: Category, count: number = 30): Question[] => {
  const questions: Question[] = [];
  
  for (let i = 0; i < count; i++) {
    let q: Question;
    switch (category) {
      case 'addition':
        q = generateAddition();
        break;
      case 'subtraction':
        q = generateSubtraction();
        break;
      case 'comparison':
        q = generateComparison();
        break;
      case 'word_problems':
        q = generateWordProblem();
        break;
      case 'counting':
        q = generateCounting();
        break;
      case 'missing_number':
        q = generateMissingNumber();
        break;
      case 'sorting':
        q = generateSorting();
        break;
      default:
        q = generateAddition();
    }
    questions.push({ ...q, id: `${category}-${i}` });
  }
  
  return questions;
};

const generateAddition = (): Question => {
  const a = Math.floor(Math.random() * 50);
  const b = Math.floor(Math.random() * (100 - a));
  const correct = a + b;
  const options = shuffle([correct.toString(), (correct + 2).toString(), (correct - 2).toString(), (correct + 10).toString()]);
  return {
    id: '',
    text: `${a} + ${b} = ?`,
    options,
    correctAnswer: correct.toString(),
    explanation: `Khi cộng ${a} với ${b}, ta được kết quả là ${correct}.`
  };
};

const generateSubtraction = (): Question => {
  const a = Math.floor(Math.random() * 100);
  const b = Math.floor(Math.random() * a);
  const correct = a - b;
  const options = shuffle([correct.toString(), (correct + 1).toString(), (correct - 1).toString(), (correct + 5).toString()]);
  return {
    id: '',
    text: `${a} - ${b} = ?`,
    options,
    correctAnswer: correct.toString(),
    explanation: `Khi lấy ${a} trừ đi ${b}, ta còn lại ${correct}.`
  };
};

const generateComparison = (): Question => {
  const a = Math.floor(Math.random() * 100);
  const b = Math.floor(Math.random() * 100);
  let correct = '=';
  if (a > b) correct = '>';
  if (a < b) correct = '<';
  return {
    id: '',
    text: `So sánh: ${a} ... ${b}`,
    options: ['>', '<', '='],
    correctAnswer: correct,
    explanation: `${a} ${correct === '>' ? 'lớn hơn' : correct === '<' ? 'bé hơn' : 'bằng'} ${b}.`
  };
};

const generateWordProblem = (): Question => {
  const names = ['Lan', 'Nam', 'Hoa', 'Minh', 'An'];
  const items = ['quả táo', 'viên kẹo', 'quyển vở', 'bút chì'];
  const name = names[Math.floor(Math.random() * names.length)];
  const item = items[Math.floor(Math.random() * items.length)];
  const a = Math.floor(Math.random() * 20) + 1;
  const b = Math.floor(Math.random() * 20) + 1;
  const isPlus = Math.random() > 0.5;
  
  if (isPlus) {
    const correct = a + b;
    return {
      id: '',
      text: `${name} có ${a} ${item}. Mẹ cho thêm ${b} ${item}. Hỏi ${name} có tất cả bao nhiêu ${item}?`,
      options: shuffle([correct.toString(), (correct + 2).toString(), (correct - 2).toString(), (correct + 5).toString()]),
      correctAnswer: correct.toString(),
      explanation: `Ta thực hiện phép cộng: ${a} + ${b} = ${correct}.`
    };
  } else {
    const correct = a + b - a; // ensures positive
    const total = a + b;
    return {
      id: '',
      text: `${name} có ${total} ${item}. ${name} cho bạn ${a} ${item}. Hỏi ${name} còn lại bao nhiêu ${item}?`,
      options: shuffle([b.toString(), (b + 1).toString(), (b - 1).toString(), (b + 3).toString()]),
      correctAnswer: b.toString(),
      explanation: `Ta thực hiện phép trừ: ${total} - ${a} = ${b}.`
    };
  }
};

const generateCounting = (): Question => {
  const count = Math.floor(Math.random() * 10) + 1;
  const emoji = ['🍎', '⭐️', '🍭', '🐱', '🌈'][Math.floor(Math.random() * 5)];
  return {
    id: '',
    text: `Có bao nhiêu ${emoji} ở đây? \n ${Array(count).fill(emoji).join(' ')}`,
    options: shuffle([count.toString(), (count + 1).toString(), (count - 1).toString(), (count + 2).toString()]),
    correctAnswer: count.toString(),
    explanation: `Khi đếm từng cái một, ta thấy có tất cả ${count} ${emoji}.`
  };
};

const generateMissingNumber = (): Question => {
  const start = Math.floor(Math.random() * 80);
  const step = 1;
  const missingIdx = Math.floor(Math.random() * 5);
  const sequence = Array.from({ length: 5 }, (_, i) => start + i * step);
  const correct = sequence[missingIdx];
  const displaySeq = sequence.map((n, i) => i === missingIdx ? '?' : n).join(', ');
  
  return {
    id: '',
    text: `Điền số còn thiếu vào chỗ trống: ${displaySeq}`,
    options: shuffle([correct.toString(), (correct + 1).toString(), (correct - 1).toString(), (correct + 10).toString()]),
    correctAnswer: correct.toString(),
    explanation: `Dãy số đang tăng dần 1 đơn vị, số còn thiếu là ${correct}.`
  };
};

const generateSorting = (): Question => {
  const nums = Array.from({ length: 4 }, () => Math.floor(Math.random() * 100));
  const uniqueNums = Array.from(new Set(nums));
  while (uniqueNums.length < 4) {
    uniqueNums.push(Math.floor(Math.random() * 100));
  }
  const isAsc = Math.random() > 0.5;
  const sorted = [...uniqueNums].sort((a, b) => isAsc ? a - b : b - a);
  const correct = sorted.join(', ');
  
  // Generate some wrong permutations
  const wrong1 = [...uniqueNums].sort((a, b) => isAsc ? b - a : a - b).join(', ');
  const wrong2 = shuffle([...uniqueNums]).join(', ');
  const wrong3 = [...uniqueNums].join(', ');

  return {
    id: '',
    text: `Sắp xếp các số sau theo thứ tự ${isAsc ? 'tăng dần' : 'giảm dần'}: ${uniqueNums.join(', ')}`,
    options: shuffle([correct, wrong1, wrong2, wrong3]),
    correctAnswer: correct,
    explanation: `Thứ tự đúng là ${correct}.`
  };
};

const shuffle = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};
