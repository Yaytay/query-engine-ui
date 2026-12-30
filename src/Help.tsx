import { useState, useEffect } from 'react';

import DragBar from './components/DragBar'

import Article from '@mui/icons-material/Article';
import Box from '@mui/material/Box';
import Folder from '@mui/icons-material/Folder';
import FolderOpen from '@mui/icons-material/FolderOpen';
import IconButton from '@mui/material/IconButton';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView'
import { TreeItem } from '@mui/x-tree-view/TreeItem'

import { components } from "./Query-Engine-Schema"
import { useParams, useNavigate } from 'react-router'

interface HelpProps {
  docs: components["schemas"]["DocDir"]
  , baseUrl: string
}

function Help(props : HelpProps) {

  const [drawerWidth, setDrawerWidth] = useState(250)
  const [displayDrawer, setDisplayDrawer] = useState(true)
  const [helpUrl, setHelpUrl] = useState(props.baseUrl + 'api/docs/Introduction.html')
  const { parent, stub } = useParams()
  const navigate = useNavigate()

  function getDocFromStub() {
    if (stub) {
      if (parent) {
        return parent + '/' + stub
      } else {
        return stub
      }
    }  
    return 'Introduction.html'
  }

  const path =  getDocFromStub()
  console.log(path)

  useEffect(() => {
    if (path) {
      setHelpUrl(props.baseUrl + 'api/docs/' + path)
    }
  }, [path, props.baseUrl])

  interface TabPanelProps {
    children: any
    , value: number
    , index: number
  }

  function TabPanel(props : TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        style={{ height: 'calc(100% - 55px)', overflowY: 'auto' }}
        {...other}
      >
        {value === index && (
          <Box sx={{ p: 3 }}>
            {children}
          </Box>
        )}
      </div>
    );
  }

  const [defaultExpanded, _] = useState(() => {
    const saved = localStorage.getItem("help-dir-state")
    return saved ? JSON.parse(saved) : saved
  })

  useEffect(() => {
    function AddToNodeMap(nm: any, dirs: string[], node : components["schemas"]["DocNode"]) {
      if (Array.isArray(node.children)) {
        node.children.forEach((n : components["schemas"]["DocNode"]) => AddToNodeMap(nm, dirs, n));
        dirs.push(node.path)
      } else {
        nm[node.path] = node;
      }
    }
    const dirs = [] as string[]
    AddToNodeMap({}, dirs, props.docs);

    if (defaultExpanded) {
      setExpanded(dirs.filter(value => defaultExpanded.includes(value)))
    } else {
      setExpanded(dirs) 
    }
  }, [props.docs, defaultExpanded])

  const [expanded, setExpanded] = useState([] as string[])
  const [selected, setSelected] = useState('')

  useEffect(() => {
    localStorage.setItem("help-dir-state", JSON.stringify(expanded));
  }, [expanded]);

  const handleToggle = (_: React.SyntheticEvent | null, nodeIds: string[]) => {
    setExpanded(nodeIds)
  };

  const handleSelect = (_: React.SyntheticEvent | null, itemId: string | null) => {
    if (itemId) {
      setSelected(itemId)
      if (!isDirectoryPath(props.docs, itemId)) {
        fileSelected(itemId);
      }
    } else {
      setSelected('')
      fileSelected('')
    }
  };

  function fileSelected(path : string) {
    navigate('/ui/help/' + path);
  }

  const isDocFile = (n : components["schemas"]["DocNode"]) : n is components["schemas"]["DocFile"] => {
    return ! Array.isArray(n.children);
  }

  const isDirectoryPath = (node : components["schemas"]["DocNode"], path : string) : boolean => {
    if (!Array.isArray(node.children)) {
      return false;
    }
    if (node.path === path) {
      return true;
    }
    return node.children.some((child : components["schemas"]["DocNode"]) => isDirectoryPath(child, path));
  };

  const renderTree = (node : components["schemas"]["DocNode"]) => {
    if (isDocFile(node)) {
      if (node.title) {
        return (
          <TreeItem key={node.name} itemId={node.path} label={node.title ?? node.name} />
        )
      }
    } else {
      const nodeDir = node as components["schemas"]["DocDir"]
      return (
        <TreeItem key={nodeDir.name} itemId={nodeDir.path} label={nodeDir.name} >
          { nodeDir.children && nodeDir.children.map((child : components["schemas"]["DocNode"]) => renderTree(child)) }
        </TreeItem>
      )
    }
  };

  function drawerWidthChange(w : number) {
    if (w > 200) {
      setDrawerWidth(w)
    }
  }

  function drawerHide() {
    setDisplayDrawer(!displayDrawer)
  }


  return (
    <div className="h-full flex">
      {displayDrawer && (
        <>
          <div style={{ width: drawerWidth }} className="h-full box-border " >
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={0} >
                <Tab label="Files" />
              </Tabs>
            </Box>
            <TabPanel value={0} index={0}>
              <Box>
                <SimpleTreeView
                  aria-label="file system navigator"
                  slots={{
                    collapseIcon: FolderOpen
                    , expandIcon: Folder
                    , endIcon: Article
                  }}
                  expandedItems={expanded}
                  selectedItems={selected}
                  onExpandedItemsChange={handleToggle}
                  onSelectedItemsChange={handleSelect}
                  sx={{ height: '100%', flexGrow: 1, maxWidth: 400, overflowY: 'auto' }}
                >
                  {props.docs.children && props.docs.children.map((node : components["schemas"]["DocNode"]) => renderTree(node))}
                </SimpleTreeView>
              </Box>
            </TabPanel>
          </div>
          <DragBar onChange={drawerWidthChange} />
        </>
      )}
      {displayDrawer || (
        <div className="h-full w-10 border-r-2 align-top">
          <div>
            <IconButton sx={{ 'borderRadius': '20%' }} onClick={drawerHide}>
              <KeyboardDoubleArrowRightIcon fontSize="small" />
            </IconButton>
          </div>
        </div>
      )}

      <Box
        component="main"
        sx={{ flexGrow: 1, p: '10px 0 0 0', width: { sm: `calc(100% - ${drawerWidth}px)`} }}
      >
        <iframe src={helpUrl}  width={'100%'} height={'100%'} style={{ border: '0px' }}></iframe>
      </Box>
    </div>);
}

export default Help;
