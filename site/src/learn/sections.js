// 학습 자료 장 목록 (순서 = no)
import principle from './sec_principle.js';
import design from './sec_design.js';
import mastermix from './sec_mastermix.js';
import pipetting from './sec_pipetting.js';
import workflow from './sec_workflow.js';
import analysis from './sec_analysis.js';
import troubleshoot from './sec_troubleshoot.js';
import glossary from './sec_glossary.js';

export const SECTIONS = [principle, design, mastermix, pipetting, workflow, analysis, troubleshoot, glossary].sort((a, b) => a.no - b.no);
