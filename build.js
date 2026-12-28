const fs=require('node:fs')
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*PLANNER*/',()=>fs.readFileSync('planner.js','utf8')))
