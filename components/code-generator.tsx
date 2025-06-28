"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, Download, Play } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface CodeGeneratorProps {
  workflow: any
  generatedCode: string
  onCodeGenerate: (code: string) => void
}

export function CodeGenerator({ workflow, generatedCode, onCodeGenerate }: CodeGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  const generateGoogleAppsScript = () => {
    setIsGenerating(true)

    setTimeout(() => {
      const code = generateWorkflowCode(workflow)
      onCodeGenerate(code)
      setIsGenerating(false)
    }, 1000)
  }

  const generateWorkflowCode = (workflow: any) => {
    const { nodes, edges } = workflow

    if (!nodes.length) {
      return "// No workflow nodes to generate code from"
    }

    let code = `/**
 * Generated Google Apps Script for CSV Workflow
 * Generated on: ${new Date().toISOString()}
 */

// Result type for data flow
class Result {
  constructor(data, error = null) {
    this.data = data;
    this.error = error;
    this.isSuccess = error === null;
  }
  
  static success(data) {
    return new Result(data, null);
  }
  
  static error(error) {
    return new Result(null, error);
  }
}

function processWorkflow() {
  try {
`

    // Generate code for each node type
    nodes.forEach((node, index) => {
      code += generateNodeCode(node, index)
    })

    code += `
    Logger.log('Workflow completed successfully');
  } catch (error) {
    Logger.log('Workflow failed: ' + error.toString());
    throw error;
  }
}

// Helper functions
function parseCSV(csvText, delimiter = ',', hasHeader = true) {
  const lines = csvText.split('\\n').filter(line => line.trim());
  const result = [];
  
  let startIndex = 0;
  let headers = [];
  
  if (hasHeader && lines.length > 0) {
    headers = lines[0].split(delimiter).map(h => h.trim());
    startIndex = 1;
  }
  
  for (let i = startIndex; i < lines.length; i++) {
    const values = lines[i].split(delimiter);
    const row = {};
    
    if (hasHeader) {
      headers.forEach((header, index) => {
        row[header] = values[index] ? values[index].trim() : '';
      });
    } else {
      values.forEach((value, index) => {
        row[\`column_\${index}\`] = value.trim();
      });
    }
    
    result.push(row);
  }
  
  return result;
}

function validateRow(row, rules) {
  for (const rule of rules) {
    const value = row[rule.column];
    
    switch (rule.type) {
      case 'required':
        if (!value || value.trim() === '') {
          return \`Required field '\${rule.column}' is empty\`;
        }
        break;
      case 'number':
        if (isNaN(Number(value))) {
          return \`Field '\${rule.column}' must be a number\`;
        }
        break;
      case 'email':
        const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
        if (!emailRegex.test(value)) {
          return \`Field '\${rule.column}' must be a valid email\`;
        }
        break;
      case 'date':
        if (isNaN(Date.parse(value))) {
          return \`Field '\${rule.column}' must be a valid date\`;
        }
        break;
    }
  }
  
  return null;
}

function filterRow(row, conditions) {
  for (const condition of conditions) {
    const value = condition.column === '*' ? 
      Object.values(row).join('') : 
      row[condition.column];
    
    switch (condition.operator) {
      case 'equals':
        if (value !== condition.value) return false;
        break;
      case 'not_equals':
        if (value === condition.value) return false;
        break;
      case 'greater':
        if (Number(value) <= Number(condition.value)) return false;
        break;
      case 'less':
        if (Number(value) >= Number(condition.value)) return false;
        break;
      case 'contains':
        if (!value.toString().includes(condition.value)) return false;
        break;
    }
  }
  
  return true;
}

function aggregateData(data, groupBy, aggregations) {
  const groups = {};
  
  // Group data
  data.forEach(row => {
    const key = groupBy.map(col => row[col]).join('|');
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(row);
  });
  
  // Aggregate each group
  const result = [];
  Object.entries(groups).forEach(([key, rows]) => {
    const aggregatedRow = {};
    
    // Add group by columns
    groupBy.forEach((col, index) => {
      aggregatedRow[col] = key.split('|')[index];
    });
    
    // Calculate aggregations
    aggregations.forEach(agg => {
      const values = rows.map(row => Number(row[agg.column]) || 0);
      const targetCol = agg.as || \`\${agg.function}_\${agg.column}\`;
      
      switch (agg.function) {
        case 'sum':
          aggregatedRow[targetCol] = values.reduce((a, b) => a + b, 0);
          break;
        case 'avg':
          aggregatedRow[targetCol] = values.reduce((a, b) => a + b, 0) / values.length;
          break;
        case 'count':
          aggregatedRow[targetCol] = values.length;
          break;
        case 'min':
          aggregatedRow[targetCol] = Math.min(...values);
          break;
        case 'max':
          aggregatedRow[targetCol] = Math.max(...values);
          break;
      }
    });
    
    result.push(aggregatedRow);
  });
  
  return result;
}

function convertData(data, mappings) {
  return data.map(row => {
    const convertedRow = {};
    
    mappings.forEach(mapping => {
      const value = row[mapping.source];
      
      if (mapping.transform) {
        try {
          const transformedValue = eval(\`(function(value) { return \${mapping.transform}; })(value)\`);
          convertedRow[mapping.target] = transformedValue;
        } catch (error) {
          convertedRow[mapping.target] = value;
        }
      } else {
        convertedRow[mapping.target] = value;
      }
    });
    
    return convertedRow;
  });
}

function arrayToCSV(data, includeHeader = true) {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  let csv = '';
  
  if (includeHeader) {
    csv += headers.join(',') + '\\n';
  }
  
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header] || '';
      return \`"\${value.toString().replace(/"/g, '""')}"\`;
    });
    csv += values.join(',') + '\\n';
  });
  
  return csv;
}
`

    return code
  }

  const generateNodeCode = (node: any, index: number) => {
    const varName = `step${index + 1}Data`

    switch (node.type) {
      case "input":
        return `
    // Input: ${node.data.label}
    const inputFile${index} = DriveApp.getFilesByName('${node.data.fileName}').next();
    const csvContent${index} = inputFile${index}.getBlob().getDataAsString();
    let ${varName} = parseCSV(csvContent${index}, '${node.data.delimiter}', ${node.data.hasHeader});
    Logger.log('Loaded ' + ${varName}.length + ' rows from ${node.data.fileName}');
`

      case "parsing":
        const rules = node.data.validationRules || []
        return `
    // Parsing: ${node.data.label}
    const validationRules${index} = ${JSON.stringify(rules)};
    let ${varName} = [];
    
    step${index}Data.forEach(row => {
      const error = validateRow(row, validationRules${index});
      if (error) {
        ${varName}.push(Result.error(error));
      } else {
        ${varName}.push(Result.success(row));
      }
    });
    Logger.log('Parsed ' + ${varName}.filter(r => r.isSuccess).length + ' valid rows');
`

      case "filtering":
        const conditions = node.data.conditions || []
        return `
    // Filtering: ${node.data.label}
    const filterConditions${index} = ${JSON.stringify(conditions)};
    let ${varName} = [];
    
    step${index}Data.forEach(result => {
      if (result.error) {
        ${node.data.errorHandling === "return" ? `${varName}.push(result);` : "// Ignore error rows"}
      } else if (filterRow(result.data, filterConditions${index})) {
        ${varName}.push(Result.success(result.data));
      }
    });
    Logger.log('Filtered to ' + ${varName}.length + ' rows');
`

      case "aggregating":
        const groupBy = node.data.groupBy || []
        const aggregations = node.data.aggregations || []
        return `
    // Aggregating: ${node.data.label}
    const successfulRows${index} = step${index}Data.filter(r => r.isSuccess).map(r => r.data);
    const aggregatedData${index} = aggregateData(
      successfulRows${index}, 
      ${JSON.stringify(groupBy)}, 
      ${JSON.stringify(aggregations)}
    );
    let ${varName} = aggregatedData${index}.map(row => Result.success(row));
    Logger.log('Aggregated to ' + ${varName}.length + ' rows');
`

      case "converting":
        const mappings = node.data.mappings || []
        return `
    // Converting: ${node.data.label}
    const mappings${index} = ${JSON.stringify(mappings)};
    const successfulRows${index} = step${index}Data.filter(r => r.isSuccess).map(r => r.data);
    const convertedData${index} = convertData(successfulRows${index}, mappings${index});
    let ${varName} = convertedData${index}.map(row => Result.success(row));
    Logger.log('Converted ' + ${varName}.length + ' rows');
`

      case "output":
        return `
    // Output: ${node.data.label}
    const finalData${index} = step${index}Data.filter(r => r.isSuccess).map(r => r.data);
    const csvOutput${index} = arrayToCSV(finalData${index}, ${node.data.includeHeader});
    
    const outputBlob${index} = Utilities.newBlob(csvOutput${index}, 'text/csv', '${node.data.fileName}');
    DriveApp.createFile(outputBlob${index});
    Logger.log('Created output file: ${node.data.fileName} with ' + finalData${index}.length + ' rows');
`

      default:
        return `
    // ${node.type}: ${node.data.label}
    let ${varName} = step${index}Data; // Pass through
`
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode)
  }

  const downloadCode = () => {
    const blob = new Blob([generatedCode], { type: "text/javascript" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "workflow.gs"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Generated Code</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={generateGoogleAppsScript} disabled={isGenerating}>
              <Play className="w-4 h-4 mr-2" />
              {isGenerating ? "Generating..." : "Generate"}
            </Button>
            {generatedCode && (
              <>
                <Button variant="outline" size="sm" onClick={copyToClipboard}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={downloadCode}>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1">
        {!generatedCode ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-lg font-medium mb-2">No code generated</div>
              <div className="text-sm">Build your workflow and click Generate to create Google Apps Script code</div>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="apps-script" className="h-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="apps-script">Apps Script</TabsTrigger>
              <TabsTrigger value="instructions">Instructions</TabsTrigger>
            </TabsList>

            <TabsContent value="apps-script" className="h-full p-0">
              <ScrollArea className="h-full">
                <pre className="p-4 text-sm font-mono bg-gray-50 whitespace-pre-wrap">
                  <code>{generatedCode}</code>
                </pre>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="instructions" className="h-full p-0">
              <ScrollArea className="h-full p-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-3">How to use this code in Google Apps Script</h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <strong>1. Create a new Google Apps Script project</strong>
                      <p className="text-gray-600 mt-1">Go to script.google.com and create a new project</p>
                    </div>
                    <div>
                      <strong>2. Replace the default code</strong>
                      <p className="text-gray-600 mt-1">Delete the default myFunction() and paste the generated code</p>
                    </div>
                    <div>
                      <strong>3. Prepare your input files</strong>
                      <p className="text-gray-600 mt-1">
                        Upload your CSV files to Google Drive with the exact names specified in your workflow
                      </p>
                    </div>
                    <div>
                      <strong>4. Run the workflow</strong>
                      <p className="text-gray-600 mt-1">
                        Execute the processWorkflow() function to run your CSV processing pipeline
                      </p>
                    </div>
                    <div>
                      <strong>5. Check the output</strong>
                      <p className="text-gray-600 mt-1">The processed CSV files will be created in your Google Drive</p>
                    </div>
                  </div>
                </Card>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
