import { scenarios, development } from '../site/data/cases.js';
import { infer, modelInfo } from './model.mjs';

const [id = 'S01', model = 'qwen2.5:1.5b'] = process.argv.slice(2);
const scenario = [...development, ...scenarios].find(item => item.id === id);
if (!scenario) throw new Error('Cenário sintético desconhecido: ' + id);
const info = await modelInfo(model);
const result = await infer(scenario, info.name);
console.log(JSON.stringify({ mode: 'Inferência local real', info, scenario: id, ...result }, null, 2));
if (result.error || result.referenceErrors?.length) process.exitCode = 1;
