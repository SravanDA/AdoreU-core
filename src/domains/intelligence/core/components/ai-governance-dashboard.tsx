"use client"

import React from "react"
import { ShieldCheck, Activity, BrainCircuit, AlertTriangle, ArrowUpRight, ArrowDownRight, CheckCircle2, XCircle } from "lucide-react"
import { TrustLevelManager, TrustConfig } from "./trust-level-manager"

export interface AIGovernanceProps {
  workspaceId: string
  dailyBudget: { used: number, total: number }
  acceptanceRate: number // 0-100
  successRate: number // 0-100
  trustConfigs: TrustConfig[]
  recentDecisions: any[]
  onUpdateTrustLevel: (actionType: string, level: number) => Promise<void>
  onResetCircuit: (actionType: string) => Promise<void>
}

export function AIGovernanceDashboard({
  dailyBudget,
  acceptanceRate,
  successRate,
  trustConfigs,
  recentDecisions,
  onUpdateTrustLevel,
  onResetCircuit
}: AIGovernanceProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">AI Governance</h1>
          <p className="text-gray-500 mt-1">Monitor and control artificial intelligence autonomy across your workspace.</p>
        </div>
      </div>

      {/* High-Level Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-adu-neon text-white border-transparent rounded-[20px] p-5 border border-adu-border ">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-600 text-sm">Daily Action Budget</h3>
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
              <Activity className="w-4 h-4 text-indigo-600" />
            </div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 mb-1">{dailyBudget.used} <span className="text-gray-400 text-lg font-medium">/ {dailyBudget.total}</span></div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
            <div 
              className={`h-2 rounded-full ${dailyBudget.used / dailyBudget.total > 0.9 ? 'bg-red-500' : 'bg-indigo-600'}`} 
              style={{ width: `${Math.min(100, (dailyBudget.used / dailyBudget.total) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-adu-neon text-white border-transparent rounded-[20px] p-5 border border-adu-border ">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-600 text-sm">Human Acceptance Rate</h3>
            <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <div className="text-2xl font-semibold text-gray-900">{acceptanceRate}%</div>
            {acceptanceRate > 80 ? (
              <span className="flex items-center text-xs font-medium text-green-600 mb-1"><ArrowUpRight className="w-3 h-3 mr-0.5" /> High</span>
            ) : (
              <span className="flex items-center text-xs font-medium text-orange-600 mb-1"><ArrowDownRight className="w-3 h-3 mr-0.5" /> Needs improvement</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-2">Percentage of AI proposals approved by Team Member.</p>
        </div>

        <div className="bg-adu-neon text-white border-transparent rounded-[20px] p-5 border border-adu-border ">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-600 text-sm">Execution Success Rate</h3>
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <BrainCircuit className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <div className="text-2xl font-semibold text-gray-900">{successRate}%</div>
            {successRate > 95 ? (
              <span className="flex items-center text-xs font-medium text-green-600 mb-1"><CheckCircle2 className="w-3 h-3 mr-0.5" /> Optimal</span>
            ) : (
              <span className="flex items-center text-xs font-medium text-red-600 mb-1"><AlertTriangle className="w-3 h-3 mr-0.5" /> Investigating</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-2">Percentage of autonomous actions that achieved expected outcomes.</p>
        </div>
      </div>

      {/* Trust Level Configuration */}
      <TrustLevelManager 
        configs={trustConfigs}
        onLevelChange={onUpdateTrustLevel}
        onResetCircuit={onResetCircuit}
      />

      {/* Recent Decisions Log */}
      <div className="bg-adu-neon text-white border-transparent rounded-[20px]  border border-adu-border overflow-hidden">
        <div className="p-6 border-b border-adu-border">
          <h2 className="text-lg font-semibold text-gray-900">Recent AI Audit Trail</h2>
          <p className="text-sm text-gray-500 mt-1">Verifiable record of every AI proposal and outcome.</p>
        </div>
        <div className="overflow-hidden border border-adu-border rounded-[20px] bg-transparent">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 font-medium">
              <tr className="border-b border-adu-border">
                <th className="px-5 py-4 border-r border-adu-border last:border-r-0">Time</th>
                <th className="px-5 py-4 border-r border-adu-border last:border-r-0">Action Type</th>
                <th className="px-5 py-4 border-r border-adu-border last:border-r-0">Confidence</th>
                <th className="px-5 py-4 border-r border-adu-border last:border-r-0">Response</th>
                <th className="px-5 py-4 border-r border-adu-border last:border-r-0">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {recentDecisions.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/50 border-b border-adu-border last:border-b-0">
                  <td className="px-5 py-4 whitespace-nowrap text-gray-500 border-r border-adu-border last:border-r-0">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-900 border-r border-adu-border last:border-r-0">
                    {log.actionType.replace(/_/g, ' ')}
                  </td>
                  <td className="px-5 py-4 border-r border-adu-border last:border-r-0">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      log.confidence >= 90 ? 'bg-green-100 text-green-700' :
                      log.confidence >= 75 ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {log.confidence}%
                    </span>
                  </td>
                  <td className="px-5 py-4 border-r border-adu-border last:border-r-0">
                    {log.humanResponse === 'accepted' && <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5"/> Accepted</span>}
                    {log.humanResponse === 'rejected' && <span className="text-red-600 flex items-center gap-1"><XCircle className="w-3.5 h-3.5"/> Rejected</span>}
                    {log.humanResponse === 'modified' && <span className="text-blue-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5"/> Modified</span>}
                    {!log.humanResponse && <span className="text-gray-400 text-xs italic">Autonomous</span>}
                  </td>
                  <td className="px-5 py-4 border-r border-adu-border last:border-r-0">
                    {log.outcomeSuccess === true && <span className="text-green-600 font-medium">Success</span>}
                    {log.outcomeSuccess === false && <span className="text-red-600 font-medium">Failed</span>}
                    {log.outcomeSuccess === null && <span className="text-gray-400">Pending</span>}
                  </td>
                </tr>
              ))}
              
              {recentDecisions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No recent AI decisions found in the audit trail.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
