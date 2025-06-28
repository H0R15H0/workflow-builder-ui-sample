"use client"

import { Play } from "lucide-react"
import { BaseNode } from "./base-node"

export function ParsingNode({ data }) {
  return (
    <BaseNode data={data} type="parsing" icon={<Play className="w-4 h-4" />} color="bg-green-500">
      <div>
        <div>Validation rules: {data.validationRules?.length || 0}</div>
      </div>
    </BaseNode>
  )
}
