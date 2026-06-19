import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { AppShell } from './components/AppShell'
import { AppProvider } from './context/AppContext'
import { DashboardPage } from './pages/DashboardPage'
import { ExercisesPage } from './pages/ExercisesPage'
import { NewExercisePage } from './pages/NewExercisePage'
import { NewRoutinePage } from './pages/NewRoutinePage'
import { EditRoutinePage } from './pages/EditRoutinePage'
import { ProgressPage } from './pages/ProgressPage'
import { RoutinesPage } from './pages/RoutinesPage'
import { WorkoutPage } from './pages/WorkoutPage'

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="routines" element={<RoutinesPage />} />
            <Route path="routines/new" element={<NewRoutinePage />} />
            <Route path="routines/:routineId/edit" element={<EditRoutinePage />} />
            <Route path="workout/:routineId" element={<WorkoutPage />} />
            <Route path="exercises" element={<ExercisesPage />} />
            <Route path="exercises/new" element={<NewExercisePage />} />
            <Route path="progress" element={<ProgressPage />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}

export default App
