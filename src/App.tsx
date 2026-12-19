import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useMatch } from 'react-router-dom'
import CalculatorCategoryPage from './pages/CalculatorCategoryPage'
import CalculatorDetailPage from './pages/CalculatorDetailPage'
import CalculatorsPage from './pages/CalculatorsPage'
import EnergyKnowledgePage from './pages/EnergyKnowledgePage'
import FluentGuidePage from './pages/FluentGuidePage'
import FluentMeshingPage from './pages/FluentMeshingPage'
import IcepakGuidePage from './pages/IcepakGuidePage'
import ComsolGuidePage from './pages/ComsolGuidePage'
import AnsysMeshingPage from './pages/AnsysMeshingPage'
import SpaceClaimGuidePage from './pages/SpaceClaimGuidePage'
import CfdPostGuidePage from './pages/CfdPostGuidePage'
import MatlabGuidePage from './pages/MatlabGuidePage'
import TecplotGuidePage from './pages/TecplotGuidePage'
import StarCcmGuidePage from './pages/StarCcmGuidePage'
import CfdToolkitPage from './pages/CfdToolkitPage'
import FormulaLibraryPage from './pages/FormulaLibraryPage'
import HomePage from './pages/HomePage'
import CfdPracticePage from './pages/CfdPracticePage'
import ThermalLabPage from './pages/ThermalLabPage'
import UnitConverterPage from './pages/UnitConverterPage'
import { GlobalSearchModal } from './components/GlobalSearchModal'
import { AppUpdater } from './components/AppUpdater'
import { MobileFullscreenButton } from './components/MobileFullscreenButton'
import { FluentLauncher } from './fluentMock/components/FluentLauncher'
import PageHeader from './components/PageHeader'
import { OPEN_GLOBAL_SEARCH_EVENT } from './search/globalSearchIndex'
import { APP_VERSION } from './utils/appMeta'
import './App.css'

function App() {
  const isSolutionWorkbench = useMatch('/fluent-guide')
  const isMeshingWorkbench = useMatch('/fluent-meshing')
  const isIcepakWorkbench = useMatch('/icepak-guide')
  const isComsolWorkbench = useMatch('/comsol-guide')
  const isSpaceClaimWorkbench = useMatch('/spaceclaim-guide')
  const isAnsysMeshingWorkbench = useMatch('/ansys-meshing')
  const isCfdPostWorkbench = useMatch('/cfd-post')
  const isTecplotWorkbench = useMatch('/tecplot-guide')
  const isStarCcmWorkbench = useMatch('/starccm-guide')
  const isMatlabWorkbench = useMatch('/matlab-guide')
  const isWorkbench = Boolean(
    isSolutionWorkbench ||
    isMeshingWorkbench ||
    isIcepakWorkbench ||
    isComsolWorkbench ||
    isSpaceClaimWorkbench ||
    isAnsysMeshingWorkbench ||
    isCfdPostWorkbench ||
    isTecplotWorkbench ||
    isMatlabWorkbench ||
    isStarCcmWorkbench,
  )
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    function handleOpenSearch() {
      setSearchOpen(true)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, handleOpenSearch)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener(OPEN_GLOBAL_SEARCH_EVENT, handleOpenSearch)
    }
  }, [])

  return (
    <div className="app-shell">
      {!isWorkbench && (
        <header className="site-header">
          <div className="brand-block">
            <NavLink to="/" className="brand">
              CFD Assistant
            </NavLink>
          </div>
          <nav className="site-nav" aria-label="Primary navigation">
            <NavLink to="/" end>
              功能首页
            </NavLink>
            <span className="site-nav-sep" aria-hidden="true" />
            <NavLink to="/spaceclaim-guide">SpaceClaim</NavLink>
            <NavLink to="/ansys-meshing">Ansys Meshing</NavLink>
            <NavLink to="/fluent-meshing">Fluent Meshing</NavLink>
            <NavLink to="/fluent-guide">Fluent 功能导览</NavLink>
            <NavLink to="/icepak-guide">Icepak</NavLink>
            <NavLink to="/comsol-guide">COMSOL</NavLink>
            <NavLink to="/starccm-guide">STAR-CCM+</NavLink>
            <NavLink to="/cfd-post">CFD-Post</NavLink>
            <NavLink to="/tecplot-guide">Tecplot 360</NavLink>
            <NavLink to="/matlab-guide">MATLAB &amp; Simulink</NavLink>
            <span className="site-nav-sep" aria-hidden="true" />
            <NavLink to="/cfd-toolkit">工程工具箱</NavLink>
            <NavLink to="/calculators">参数计算</NavLink>
            <NavLink to="/formulas">公式库</NavLink>
            <NavLink to="/cfd-practice">实战向导</NavLink>
            <NavLink to="/thermal-lab">热工实验</NavLink>
            <NavLink to="/knowledge">工程图解</NavLink>
          </nav>
          <div className="site-header-tools">
            <button
              type="button"
              className="site-search-trigger"
              aria-label="打开全站搜索"
              onClick={() => setSearchOpen(true)}
            >
              <span>搜索</span>
              <kbd>Ctrl K</kbd>
            </button>
            <MobileFullscreenButton />
          </div>
        </header>
      )}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/fluent-launcher" element={<div className="page fluent-launch-page"><FluentLauncher standalone /></div>} />
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route
            path="/calculators/:categoryId"
            element={<CalculatorCategoryPage />}
          />
          <Route
            path="/calculators/:categoryId/:calculatorId"
            element={<CalculatorDetailPage />}
          />
          <Route path="/formulas" element={<FormulaLibraryPage />} />
          <Route path="/cfd-practice" element={<CfdPracticePage />} />
          <Route path="/unit-converter" element={<UnitConverterPage />} />
          <Route path="/thermal-lab" element={<ThermalLabPage />} />
          <Route path="/knowledge" element={<EnergyKnowledgePage />} />
          <Route path="/knowledge/:courseId" element={<EnergyKnowledgePage />} />
          <Route
            path="/knowledge/:courseId/:topicId"
            element={<EnergyKnowledgePage />}
          />
          <Route path="/fluent-meshing" element={<FluentMeshingPage />} />
          <Route path="/fluent-guide" element={<FluentGuidePage />} />
          <Route path="/icepak-guide" element={<IcepakGuidePage />} />
          <Route path="/comsol-guide" element={<ComsolGuidePage />} />
          <Route path="/ansys-meshing" element={<AnsysMeshingPage />} />
          <Route path="/spaceclaim-guide" element={<SpaceClaimGuidePage />} />
          <Route path="/starccm-guide" element={<StarCcmGuidePage />} />
          <Route path="/cfd-post" element={<CfdPostGuidePage />} />
          <Route path="/matlab-guide" element={<MatlabGuidePage />} />
          <Route path="/tecplot-guide" element={<TecplotGuidePage />} />
          <Route path="/cfd-toolkit" element={<CfdToolkitPage />} />
          <Route path="*" element={
            <div className="page">
              <PageHeader title="找不到这个页面" description="请检查地址，或从首页进入工作台。"
                actions={<Link className="button-link" to="/">返回首页</Link>} />
            </div>
          } />
        </Routes>
      </main>

      {!isWorkbench && (
        <footer className="site-footer">
          <span>CFD Assistant</span>
          <span>Responsive web app · v{APP_VERSION}</span>
        </footer>
      )}

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AppUpdater hideCornerTrigger={isWorkbench} />
    </div>
  )
}

export default App
