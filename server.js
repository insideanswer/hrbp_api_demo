/**
 * ============================================
 * HRBP Academy - 플렉스 Mock API 서버
 * ============================================
 * 
 * 이 서버는 실제 플렉스 API를 모방한 Mock 서버입니다.
 * 수강생들이 API 연동을 실습할 수 있도록 설계되었습니다.
 * 
 * 실제 플렉스 API와의 차이점:
 * - 인증이 간소화되어 있습니다 (실습 목적)
 * - 데이터는 가상의 샘플 데이터입니다
 * - 실제 API는 더 많은 필드와 엔드포인트를 제공합니다
 */

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ============================================
// 가상 HR 데이터 생성
// ============================================

// 부서 목록
const departments = [
  { id: 'dept-001', name: '경영지원', headCount: 0 },
  { id: 'dept-002', name: '개발', headCount: 0 },
  { id: 'dept-003', name: '마케팅', headCount: 0 },
  { id: 'dept-004', name: '영업', headCount: 0 },
  { id: 'dept-005', name: '디자인', headCount: 0 },
  { id: 'dept-006', name: 'HR', headCount: 0 }
];

// 직급 목록
const positions = ['인턴', '사원', '주임', '대리', '과장', '차장', '부장', '이사'];

// 휴가 유형
const leaveTypes = ['연차', '반차(오전)', '반차(오후)', '병가', '경조사', '출산휴가', '육아휴직'];

// 한국 이름 생성기
const lastNames = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const firstNames = ['민준', '서준', '예준', '도윤', '시우', '주원', '하준', '지호', '준서', '준우', 
                    '서연', '서윤', '지우', '서현', '민서', '하은', '하린', '윤서', '지민', '채원',
                    '현우', '지훈', '성민', '영호', '재민', '동현', '승현', '정우', '태현', '민수'];

function generateKoreanName() {
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  return lastName + firstName;
}

// 날짜 생성 헬퍼
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// 구성원 데이터 생성
function generateEmployees(count) {
  const employees = [];
  const today = new Date();
  const threeYearsAgo = new Date(today.getFullYear() - 3, today.getMonth(), today.getDate());
  const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
  
  for (let i = 1; i <= count; i++) {
    const dept = departments[Math.floor(Math.random() * departments.length)];
    const joinDate = randomDate(threeYearsAgo, oneMonthAgo);
    
    // 5% 확률로 퇴사자
    const isResigned = Math.random() < 0.05;
    // 3% 확률로 휴직자
    const isOnLeave = !isResigned && Math.random() < 0.03;
    
    let status = '재직';
    let resignDate = null;
    let leaveStartDate = null;
    let leaveEndDate = null;
    
    if (isResigned) {
      status = '퇴직';
      resignDate = formatDate(randomDate(oneMonthAgo, today));
    } else if (isOnLeave) {
      status = '휴직';
      leaveStartDate = formatDate(randomDate(oneMonthAgo, today));
      const endDate = new Date(leaveStartDate);
      endDate.setMonth(endDate.getMonth() + Math.floor(Math.random() * 6) + 1);
      leaveEndDate = formatDate(endDate);
    }
    
    // 15% 확률로 핵심인재
    const isKeyTalent = Math.random() < 0.15;
    
    const employee = {
      employeeId: `EMP-${String(i).padStart(4, '0')}`,
      name: generateKoreanName(),
      email: `employee${i}@company.com`,
      departmentId: dept.id,
      departmentName: dept.name,
      position: positions[Math.floor(Math.random() * (positions.length - 2)) + 1], // 인턴~부장
      joinDate: formatDate(joinDate),
      status: status,
      resignDate: resignDate,
      leaveType: isOnLeave ? '육아휴직' : null,
      leaveStartDate: leaveStartDate,
      leaveEndDate: leaveEndDate,
      isKeyTalent: isKeyTalent,
      performanceGrade: isKeyTalent ? (Math.random() < 0.5 ? 'S' : 'A') : ['A', 'B', 'B', 'B', 'C'][Math.floor(Math.random() * 5)],
      annualLeaveBalance: Math.floor(Math.random() * 15) + 1,
      createdAt: formatDate(joinDate),
      updatedAt: formatDate(today)
    };
    
    employees.push(employee);
    
    // 부서별 인원 카운트
    if (status === '재직') {
      dept.headCount++;
    }
  }
  
  return employees;
}

// 휴가 데이터 생성
function generateLeaves(employees, startDate, endDate) {
  const leaves = [];
  const activeEmployees = employees.filter(e => e.status === '재직');
  
  // 각 재직자당 평균 1-2개의 휴가 생성
  activeEmployees.forEach(emp => {
    const leaveCount = Math.floor(Math.random() * 3); // 0~2개
    
    for (let i = 0; i < leaveCount; i++) {
      const leaveType = leaveTypes[Math.floor(Math.random() * 4)]; // 연차, 반차 위주
      const leaveStart = randomDate(startDate, endDate);
      
      let leaveDays = 1;
      if (leaveType === '연차' && Math.random() < 0.3) {
        leaveDays = Math.floor(Math.random() * 3) + 1; // 1~3일
      } else if (leaveType.includes('반차')) {
        leaveDays = 0.5;
      }
      
      const leaveEnd = new Date(leaveStart);
      leaveEnd.setDate(leaveEnd.getDate() + Math.max(0, leaveDays - 1));
      
      leaves.push({
        leaveId: `LV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        employeeId: emp.employeeId,
        employeeName: emp.name,
        departmentId: emp.departmentId,
        departmentName: emp.departmentName,
        leaveType: leaveType,
        startDate: formatDate(leaveStart),
        endDate: formatDate(leaveEnd),
        days: leaveDays,
        reason: '개인 사유',
        status: Math.random() < 0.9 ? '승인' : (Math.random() < 0.5 ? '대기' : '반려'),
        approvedBy: Math.random() < 0.9 ? '팀장' : null,
        createdAt: formatDate(new Date(leaveStart.getTime() - 7 * 24 * 60 * 60 * 1000)),
        updatedAt: formatDate(leaveStart)
      });
    }
  });
  
  return leaves;
}

// 근무 기록 생성
function generateWorkRecords(employees, date) {
  const records = [];
  const activeEmployees = employees.filter(e => e.status === '재직');
  
  activeEmployees.forEach(emp => {
    // 10% 확률로 재택근무
    const isRemote = Math.random() < 0.1;
    // 5% 확률로 외근
    const isOutside = !isRemote && Math.random() < 0.05;
    
    const checkInHour = 8 + Math.floor(Math.random() * 2); // 8~9시
    const checkInMin = Math.floor(Math.random() * 60);
    const checkOutHour = 17 + Math.floor(Math.random() * 3); // 17~19시
    const checkOutMin = Math.floor(Math.random() * 60);
    
    records.push({
      recordId: `WR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      employeeId: emp.employeeId,
      employeeName: emp.name,
      departmentId: emp.departmentId,
      departmentName: emp.departmentName,
      date: formatDate(date),
      workType: isRemote ? '재택' : (isOutside ? '외근' : '출근'),
      checkIn: `${String(checkInHour).padStart(2, '0')}:${String(checkInMin).padStart(2, '0')}`,
      checkOut: `${String(checkOutHour).padStart(2, '0')}:${String(checkOutMin).padStart(2, '0')}`,
      workingHours: checkOutHour - checkInHour + (checkOutMin - checkInMin) / 60,
      overtimeHours: Math.max(0, (checkOutHour - 18) + (checkOutMin / 60)),
      status: '정상'
    });
  });
  
  return records;
}

// 채용 현황 생성
function generateRecruitment() {
  const positions = [
    { title: '백엔드 개발자', department: '개발', planned: 3, hired: 1, status: '진행중' },
    { title: '프론트엔드 개발자', department: '개발', planned: 2, hired: 2, status: '완료' },
    { title: '데이터 분석가', department: '개발', planned: 1, hired: 0, status: '진행중' },
    { title: '마케팅 매니저', department: '마케팅', planned: 1, hired: 1, status: '완료' },
    { title: '디자이너', department: '디자인', planned: 2, hired: 1, status: '진행중' },
    { title: 'HR 담당자', department: 'HR', planned: 1, hired: 0, status: '진행중' },
    { title: '영업 담당자', department: '영업', planned: 2, hired: 1, status: '진행중' }
  ];
  
  return positions.map((pos, idx) => ({
    recruitmentId: `REC-${String(idx + 1).padStart(3, '0')}`,
    ...pos,
    openDate: formatDate(new Date(2025, 0, 1)),
    closeDate: pos.status === '완료' ? formatDate(new Date()) : null,
    applicants: Math.floor(Math.random() * 50) + 10,
    interviews: Math.floor(Math.random() * 10) + pos.hired,
    offers: pos.hired + (pos.status === '진행중' ? Math.floor(Math.random() * 2) : 0)
  }));
}

// ============================================
// 데이터 초기화
// ============================================

const EMPLOYEE_COUNT = 85; // 85명 규모 회사
let employees = generateEmployees(EMPLOYEE_COUNT);

const today = new Date();
const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
let leaves = generateLeaves(employees, monthStart, today);
let workRecords = generateWorkRecords(employees, today);
let recruitment = generateRecruitment();

// 유효한 토큰 저장소 (간단한 인메모리)
const validTokens = new Set();

// ============================================
// API 엔드포인트
// ============================================

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'HRBP Academy Mock API Server is running!' });
});

// API 문서
app.get('/api', (req, res) => {
  res.json({
    name: 'HRBP Academy Mock API',
    version: '1.0.0',
    description: '플렉스 API를 모방한 실습용 Mock API 서버입니다.',
    endpoints: {
      'POST /api/v1/auth/token': '액세스 토큰 발급',
      'GET /api/v1/employees': '구성원 목록 조회',
      'GET /api/v1/employees/:id': '구성원 상세 조회',
      'GET /api/v1/employees/stats': '구성원 통계',
      'GET /api/v1/departments': '부서 목록 조회',
      'GET /api/v1/leaves': '휴가 내역 조회',
      'GET /api/v1/leaves/today': '오늘 휴가자 조회',
      'GET /api/v1/work-records': '근무 기록 조회',
      'GET /api/v1/recruitment': '채용 현황 조회',
      'GET /api/v1/dashboard': '대시보드 종합 데이터'
    },
    authentication: {
      type: 'Bearer Token',
      header: 'Authorization: Bearer {token}',
      note: '실습용으로 client_id: hrbp_academy, client_secret: demo_secret_2025 사용'
    }
  });
});

// ============================================
// 인증 API
// ============================================

// 토큰 발급
app.post('/api/v1/auth/token', (req, res) => {
  const { client_id, client_secret, grant_type } = req.body;
  
  // 실습용 인증 정보
  if (client_id === 'hrbp_academy' && client_secret === 'demo_secret_2025' && grant_type === 'client_credentials') {
    const token = 'hrbp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
    validTokens.add(token);
    
    // 1시간 후 토큰 만료
    setTimeout(() => validTokens.delete(token), 60 * 60 * 1000);
    
    res.json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: 3600,
      scope: 'read'
    });
  } else {
    res.status(401).json({
      error: 'invalid_client',
      error_description: '인증 정보가 올바르지 않습니다.'
    });
  }
});

// 인증 미들웨어
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'unauthorized',
      error_description: 'Authorization 헤더가 필요합니다.'
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  // 실습용으로 토큰 검증 간소화
  if (!token.startsWith('hrbp_')) {
    return res.status(401).json({
      error: 'invalid_token',
      error_description: '유효하지 않은 토큰입니다.'
    });
  }
  
  next();
}

// ============================================
// 구성원 API
// ============================================

// 구성원 목록
app.get('/api/v1/employees', authenticate, (req, res) => {
  const { status, department, isKeyTalent, page = 1, limit = 100 } = req.query;
  
  let filtered = [...employees];
  
  if (status) {
    filtered = filtered.filter(e => e.status === status);
  }
  if (department) {
    filtered = filtered.filter(e => e.departmentName === department);
  }
  if (isKeyTalent === 'true') {
    filtered = filtered.filter(e => e.isKeyTalent);
  }
  
  const startIdx = (page - 1) * limit;
  const paginated = filtered.slice(startIdx, startIdx + parseInt(limit));
  
  res.json({
    success: true,
    data: paginated,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / limit)
    },
    meta: {
      requestedAt: new Date().toISOString()
    }
  });
});

// 구성원 통계
app.get('/api/v1/employees/stats', authenticate, (req, res) => {
  const active = employees.filter(e => e.status === '재직').length;
  const resigned = employees.filter(e => e.status === '퇴직').length;
  const onLeave = employees.filter(e => e.status === '휴직').length;
  const keyTalents = employees.filter(e => e.isKeyTalent && e.status === '재직').length;
  
  // 이번 달 퇴사자
  const thisMonth = new Date();
  const monthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
  const resignedThisMonth = employees.filter(e => {
    if (!e.resignDate) return false;
    return new Date(e.resignDate) >= monthStart;
  }).length;
  
  // 부서별 인원
  const byDepartment = {};
  employees.filter(e => e.status === '재직').forEach(e => {
    byDepartment[e.departmentName] = (byDepartment[e.departmentName] || 0) + 1;
  });
  
  res.json({
    success: true,
    data: {
      total: employees.length,
      active: active,
      resigned: resigned,
      onLeave: onLeave,
      keyTalents: keyTalents,
      keyTalentRatio: ((keyTalents / active) * 100).toFixed(1) + '%',
      resignedThisMonth: resignedThisMonth,
      turnoverRate: ((resignedThisMonth / (active + resignedThisMonth)) * 100).toFixed(1) + '%',
      byDepartment: byDepartment,
      byStatus: {
        '재직': active,
        '퇴직': resigned,
        '휴직': onLeave
      }
    },
    meta: {
      calculatedAt: new Date().toISOString()
    }
  });
});

// 구성원 상세
app.get('/api/v1/employees/:id', authenticate, (req, res) => {
  const employee = employees.find(e => e.employeeId === req.params.id);
  
  if (!employee) {
    return res.status(404).json({
      error: 'not_found',
      error_description: '해당 구성원을 찾을 수 없습니다.'
    });
  }
  
  res.json({
    success: true,
    data: employee
  });
});

// ============================================
// 부서 API
// ============================================

app.get('/api/v1/departments', authenticate, (req, res) => {
  // 부서별 인원 재계산
  const deptStats = departments.map(dept => {
    const deptEmployees = employees.filter(e => e.departmentId === dept.id && e.status === '재직');
    return {
      ...dept,
      headCount: deptEmployees.length,
      keyTalents: deptEmployees.filter(e => e.isKeyTalent).length
    };
  });
  
  res.json({
    success: true,
    data: deptStats
  });
});

// ============================================
// 휴가 API
// ============================================

// 휴가 내역 조회
app.get('/api/v1/leaves', authenticate, (req, res) => {
  const { startDate, endDate, status, department } = req.query;
  
  let filtered = [...leaves];
  
  if (startDate) {
    filtered = filtered.filter(l => l.startDate >= startDate);
  }
  if (endDate) {
    filtered = filtered.filter(l => l.endDate <= endDate);
  }
  if (status) {
    filtered = filtered.filter(l => l.status === status);
  }
  if (department) {
    filtered = filtered.filter(l => l.departmentName === department);
  }
  
  res.json({
    success: true,
    data: filtered,
    summary: {
      total: filtered.length,
      approved: filtered.filter(l => l.status === '승인').length,
      pending: filtered.filter(l => l.status === '대기').length,
      rejected: filtered.filter(l => l.status === '반려').length,
      totalDays: filtered.filter(l => l.status === '승인').reduce((sum, l) => sum + l.days, 0)
    }
  });
});

// 오늘 휴가자 조회
app.get('/api/v1/leaves/today', authenticate, (req, res) => {
  const today = formatDate(new Date());
  
  const todayLeaves = leaves.filter(l => 
    l.status === '승인' && 
    l.startDate <= today && 
    l.endDate >= today
  );
  
  // 휴직자도 포함
  const onLongLeave = employees.filter(e => e.status === '휴직');
  
  res.json({
    success: true,
    data: {
      date: today,
      shortTermLeaves: todayLeaves,
      longTermLeaves: onLongLeave.map(e => ({
        employeeId: e.employeeId,
        employeeName: e.name,
        departmentName: e.departmentName,
        leaveType: e.leaveType,
        startDate: e.leaveStartDate,
        expectedEndDate: e.leaveEndDate
      })),
      summary: {
        onShortLeave: todayLeaves.length,
        onLongLeave: onLongLeave.length,
        totalAbsent: todayLeaves.length + onLongLeave.length
      }
    }
  });
});

// ============================================
// 근무 기록 API
// ============================================

app.get('/api/v1/work-records', authenticate, (req, res) => {
  const { date, department } = req.query;
  
  let filtered = [...workRecords];
  
  if (date) {
    filtered = filtered.filter(r => r.date === date);
  }
  if (department) {
    filtered = filtered.filter(r => r.departmentName === department);
  }
  
  // 근무 유형별 통계
  const byWorkType = {};
  filtered.forEach(r => {
    byWorkType[r.workType] = (byWorkType[r.workType] || 0) + 1;
  });
  
  res.json({
    success: true,
    data: filtered,
    summary: {
      totalRecords: filtered.length,
      byWorkType: byWorkType,
      avgWorkingHours: (filtered.reduce((sum, r) => sum + r.workingHours, 0) / filtered.length).toFixed(1),
      totalOvertimeHours: filtered.reduce((sum, r) => sum + r.overtimeHours, 0).toFixed(1)
    }
  });
});

// ============================================
// 채용 API
// ============================================

app.get('/api/v1/recruitment', authenticate, (req, res) => {
  const totalPlanned = recruitment.reduce((sum, r) => sum + r.planned, 0);
  const totalHired = recruitment.reduce((sum, r) => sum + r.hired, 0);
  
  res.json({
    success: true,
    data: recruitment,
    summary: {
      totalPositions: recruitment.length,
      openPositions: recruitment.filter(r => r.status === '진행중').length,
      closedPositions: recruitment.filter(r => r.status === '완료').length,
      plannedHires: totalPlanned,
      actualHires: totalHired,
      fulfillmentRate: ((totalHired / totalPlanned) * 100).toFixed(1) + '%',
      totalApplicants: recruitment.reduce((sum, r) => sum + r.applicants, 0)
    }
  });
});

// ============================================
// 대시보드 종합 API
// ============================================

app.get('/api/v1/dashboard', authenticate, (req, res) => {
  // 구성원 통계
  const active = employees.filter(e => e.status === '재직').length;
  const resigned = employees.filter(e => e.status === '퇴직').length;
  const onLeave = employees.filter(e => e.status === '휴직').length;
  const keyTalents = employees.filter(e => e.isKeyTalent && e.status === '재직').length;
  
  // 이번 달 퇴사자
  const thisMonth = new Date();
  const monthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
  const resignedThisMonth = employees.filter(e => {
    if (!e.resignDate) return false;
    return new Date(e.resignDate) >= monthStart;
  }).length;
  
  // 오늘 휴가자
  const today = formatDate(new Date());
  const todayLeaves = leaves.filter(l => 
    l.status === '승인' && 
    l.startDate <= today && 
    l.endDate >= today
  );
  
  // 가동률
  const totalAbsent = todayLeaves.length + onLeave;
  const utilizationRate = ((active - todayLeaves.length) / active * 100).toFixed(1);
  
  // 채용 현황
  const totalPlanned = recruitment.reduce((sum, r) => sum + r.planned, 0);
  const totalHired = recruitment.reduce((sum, r) => sum + r.hired, 0);
  
  // 부서별 인원
  const byDepartment = {};
  employees.filter(e => e.status === '재직').forEach(e => {
    byDepartment[e.departmentName] = (byDepartment[e.departmentName] || 0) + 1;
  });
  
  res.json({
    success: true,
    data: {
      // HRBP 5대 핵심 지표
      metrics: {
        // ① 인건비 (Mock - 실제로는 급여 데이터 필요)
        laborCost: {
          monthlyTotal: 425000000, // 4.25억 (가상)
          ratio: '28.3%',
          benchmark: '25-35%',
          status: 'normal'
        },
        // ② 리텐션
        retention: {
          currentHeadcount: active,
          resignedThisMonth: resignedThisMonth,
          turnoverRate: ((resignedThisMonth / (active + resignedThisMonth)) * 100).toFixed(1) + '%',
          regrettableTurnover: Math.floor(resignedThisMonth * 0.4), // 40%가 Regrettable 가정
          status: resignedThisMonth > 3 ? 'warning' : 'normal'
        },
        // ③ 인력생산성 (가동률)
        productivity: {
          totalActive: active,
          onLeaveToday: todayLeaves.length,
          onLongLeave: onLeave,
          utilizationRate: utilizationRate + '%',
          status: parseFloat(utilizationRate) < 85 ? 'warning' : 'normal'
        },
        // ④ 핵심인재
        keyTalent: {
          total: keyTalents,
          ratio: ((keyTalents / active) * 100).toFixed(1) + '%',
          atRisk: Math.floor(keyTalents * 0.1), // 10%가 이직 위험 가정
          status: keyTalents < active * 0.1 ? 'warning' : 'normal'
        },
        // ⑤ HC이행률
        hiring: {
          plannedYTD: totalPlanned,
          actualYTD: totalHired,
          fulfillmentRate: ((totalHired / totalPlanned) * 100).toFixed(1) + '%',
          openPositions: recruitment.filter(r => r.status === '진행중').length,
          status: (totalHired / totalPlanned) < 0.7 ? 'warning' : 'normal'
        }
      },
      // 부서별 현황
      departmentBreakdown: byDepartment,
      // 오늘 부재자 명단
      absentToday: {
        onLeave: todayLeaves.map(l => ({
          name: l.employeeName,
          department: l.departmentName,
          type: l.leaveType
        })),
        onLongLeave: employees.filter(e => e.status === '휴직').map(e => ({
          name: e.name,
          department: e.departmentName,
          type: e.leaveType,
          expectedReturn: e.leaveEndDate
        }))
      },
      // 메타 정보
      generatedAt: new Date().toISOString(),
      dataAsOf: today
    }
  });
});

// ============================================
// 데이터 리프레시 (실습용)
// ============================================

app.post('/api/v1/admin/refresh', (req, res) => {
  // 데이터 새로 생성
  employees = generateEmployees(EMPLOYEE_COUNT);
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  leaves = generateLeaves(employees, monthStart, today);
  workRecords = generateWorkRecords(employees, today);
  recruitment = generateRecruitment();
  
  res.json({
    success: true,
    message: '모든 데이터가 새로 생성되었습니다.',
    summary: {
      employees: employees.length,
      leaves: leaves.length,
      workRecords: workRecords.length,
      recruitmentPositions: recruitment.length
    }
  });
});

// ============================================
// 서버 시작
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
  ============================================
  🚀 HRBP Academy Mock API Server
  ============================================
  
  서버가 포트 ${PORT}에서 실행 중입니다.
  
  📖 API 문서: http://localhost:${PORT}/api
  🏥 헬스 체크: http://localhost:${PORT}/health
  
  🔑 인증 정보 (실습용):
     - Client ID: hrbp_academy
     - Client Secret: demo_secret_2025
  
  📊 생성된 데이터:
     - 구성원: ${employees.length}명
     - 휴가 기록: ${leaves.length}건
     - 근무 기록: ${workRecords.length}건
     - 채용 포지션: ${recruitment.length}건
  
  ============================================
  `);
});

module.exports = app;
