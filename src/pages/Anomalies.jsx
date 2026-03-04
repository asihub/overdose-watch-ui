import { useEffect, useState } from 'react'
import {
  Box, Typography, Card, CardContent, Grid,
  FormControl, InputLabel, Select, MenuItem,
  CircularProgress, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Slider
} from '@mui/material'
import { detectAnomalies } from '../services/api'

const DRUGS = ['Fentanyl', 'Methamphetamine', 'Cocaine', 'Heroin', 'Oxycodone', 'Gabapentin']
const YEARS = [2019, 2020, 2021, 2022, 2023]

export default function Anomalies() {
  const [drug, setDrug] = useState('Fentanyl')
  const [baselineYear, setBaselineYear] = useState(2020)
  const [currentYear, setCurrentYear] = useState(2023)
  const [threshold, setThreshold] = useState(20)
  const [anomalies, setAnomalies] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    detectAnomalies({ drug, baselineYear, currentYear, threshold })
      .then(res => setAnomalies(res.data))
      .finally(() => setLoading(false))
  }, [drug, baselineYear, currentYear, threshold])

  const getSeverityColor = (changePercent) => {
    if (changePercent >= 200) return '#f44336'
    if (changePercent >= 100) return '#ff7043'
    if (changePercent >= 50) return '#ffa726'
    return '#ffca28'
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Anomaly Detection
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Jurisdictions with statistically significant increases in overdose deaths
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
        <Grid item xs={12} sm={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Baseline Year</InputLabel>
            <Select value={baselineYear} label="Baseline Year"
              onChange={e => setBaselineYear(e.target.value)}>
              {YEARS.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Current Year</InputLabel>
            <Select value={currentYear} label="Current Year"
              onChange={e => setCurrentYear(e.target.value)}>
              {YEARS.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography variant="caption" color="text.secondary">
            Threshold: {threshold}%
          </Typography>
          <Slider
            value={threshold}
            min={5}
            max={100}
            step={5}
            onChange={(_, v) => setThreshold(v)}
            sx={{ color: 'primary.main' }}
          />
        </Grid>
      </Grid>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Summary Cards */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              <Grid item>
                <Card sx={{ minWidth: 160 }}>
                  <CardContent>
                    <Typography variant="caption" color="text.secondary">
                      Anomalies Found
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="error.main">
                      {anomalies.length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              {anomalies.length > 0 && (
                <Grid item>
                  <Card sx={{ minWidth: 160 }}>
                    <CardContent>
                      <Typography variant="caption" color="text.secondary">
                        Highest Increase
                      </Typography>
                      <Typography variant="h4" fontWeight={700}
                        sx={{ color: getSeverityColor(anomalies[0].changePercent) }}>
                        +{anomalies[0].changePercent}%
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {anomalies[0].jurisdiction}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          </Grid>

          {/* Anomalies Table */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {drug} Deaths — {baselineYear} vs {currentYear}
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Jurisdiction</TableCell>
                        <TableCell align="right">Baseline ({baselineYear})</TableCell>
                        <TableCell align="right">Current ({currentYear})</TableCell>
                        <TableCell align="right">Change</TableCell>
                        <TableCell align="center">Severity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {anomalies.map((a, i) => (
                        <TableRow key={i} hover>
                          <TableCell>{a.jurisdiction}</TableCell>
                          <TableCell align="right">
                            {a.baselineDeaths.toLocaleString()}
                          </TableCell>
                          <TableCell align="right">
                            {a.currentDeaths.toLocaleString()}
                          </TableCell>
                          <TableCell align="right" sx={{
                            color: getSeverityColor(a.changePercent),
                            fontWeight: 700
                          }}>
                            +{a.changePercent}%
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={
                                a.changePercent >= 200 ? 'Critical' :
                                a.changePercent >= 100 ? 'High' :
                                a.changePercent >= 50 ? 'Medium' : 'Low'
                              }
                              size="small"
                              sx={{
                                backgroundColor: getSeverityColor(a.changePercent),
                                color: '#fff',
                                fontWeight: 700,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  )
}