import { useEffect, useState } from 'react'
import {
  Box, Typography, Card, CardContent, Grid,
  FormControl, InputLabel, Select, MenuItem,
  CircularProgress
} from '@mui/material'
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts'
import { getMonthlyTrend, getTrendsByDrug } from '../services/api'

const DRUGS = ['Fentanyl', 'Methamphetamine', 'Cocaine', 'Heroin', 'Oxycodone', 'Gabapentin']
const JURISDICTIONS = ['United States', 'Region 1', 'Region 2', 'Region 3', 'Region 4', 'Region 5', 'Region 6', 'Region 7', 'Region 8', 'Region 9', 'Region 10']
const YEARS = [2019, 2020, 2021, 2022, 2023]

export default function Trends() {
  const [drug, setDrug] = useState('Fentanyl')
  const [jurisdiction, setJurisdiction] = useState('United States')
  const [fromYear, setFromYear] = useState(2020)
  const [toYear, setToYear] = useState(2023)
  const [monthlyData, setMonthlyData] = useState([])
  const [drugTotals, setDrugTotals] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getMonthlyTrend({ jurisdiction, drug, fromYear, toYear }),
      getTrendsByDrug({ jurisdiction, fromYear, toYear }),
    ]).then(([monthlyRes, totalsRes]) => {
      const formatted = monthlyRes.data.map(d => ({
        ...d,
        label: `${d.year}-${String(d.month).padStart(2, '0')}`,
      }))
      setMonthlyData(formatted)
      setDrugTotals(totalsRes.data)
    }).finally(() => setLoading(false))
  }, [drug, jurisdiction, fromYear, toYear])

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Trend Analysis
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Monthly overdose death trends by drug type and jurisdiction
      </Typography>

      {/* Filters */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Drug</InputLabel>
            <Select value={drug} label="Drug" onChange={e => setDrug(e.target.value)}>
              {DRUGS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Jurisdiction</InputLabel>
            <Select value={jurisdiction} label="Jurisdiction" onChange={e => setJurisdiction(e.target.value)}>
              {JURISDICTIONS.map(j => <MenuItem key={j} value={j}>{j}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth size="small">
            <InputLabel>From Year</InputLabel>
            <Select value={fromYear} label="From Year" onChange={e => setFromYear(e.target.value)}>
              {YEARS.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth size="small">
            <InputLabel>To Year</InputLabel>
            <Select value={toYear} label="To Year" onChange={e => setToYear(e.target.value)}>
              {YEARS.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Monthly Trend Chart */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Monthly Deaths — {drug} · {jurisdiction}
                </Typography>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" tick={{ fill: '#aaa', fontSize: 10 }}
                      interval={5} />
                    <YAxis tick={{ fill: '#aaa', fontSize: 11 }}
                      tickFormatter={v => v.toLocaleString()} />
                    <Tooltip
                      formatter={(v) => [v.toLocaleString(), 'Deaths']}
                      contentStyle={{ backgroundColor: '#0d2137', border: '1px solid #333' }}
                    />
                    <Line type="monotone" dataKey="totalDeaths"
                      stroke="#4fc3f7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Drug Totals */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  All Drugs — {jurisdiction} · {fromYear}–{toYear}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1 }}>
                  {drugTotals.map((d, i) => (
                    <Box key={i} sx={{
                      p: 2, borderRadius: 2, minWidth: 160,
                      backgroundColor: 'rgba(79,195,247,0.08)',
                      border: '1px solid rgba(79,195,247,0.2)'
                    }}>
                      <Typography variant="caption" color="text.secondary">
                        {d.drug}
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        {Number(d.totalDeaths).toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  )
}