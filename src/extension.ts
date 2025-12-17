// src/extension.ts (전체 내용 교체)
import * as vscode from 'vscode';

let isPrivateMode = false;
let currentTimeout: NodeJS.Timeout | undefined;

// 난독화 스타일
const blurDecoration = vscode.window.createTextEditorDecorationType({
    opacity: '0.05',
    // letterSpacing: '0.3em'
});

export function activate(context: vscode.ExtensionContext) {
    console.log('Private Mode activated!');

    // 토글 명령
    const toggle = vscode.commands.registerCommand(
        'private-writing.toggle',
        () => {
            isPrivateMode = !isPrivateMode;
            vscode.window.showInformationMessage(
                `Private Mode: ${isPrivateMode ? 'ON' : 'OFF'}`
            );
            
            updateEditor();
        }
    );

    // 텍스트 변경 감지
    const onChange = vscode.workspace.onDidChangeTextDocument(() => {
        if (!isPrivateMode) return;
        
        const editor = vscode.window.activeTextEditor;
        if (!editor) return;

        // 타이머 초기화
        if (currentTimeout) {
            clearTimeout(currentTimeout);
        }

        // 임시로 보이게 (decoration 제거)
        editor.setDecorations(blurDecoration, []);

        // 1초 후 다시 숨김
        currentTimeout = setTimeout(() => {
            applyBlur(editor);
        }, 1000);
    });

    context.subscriptions.push(toggle, onChange);
}

function updateEditor() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    if (isPrivateMode) {
        applyBlur(editor);
    } else {
        editor.setDecorations(blurDecoration, []);
    }
}

function applyBlur(editor: vscode.TextEditor) {
    const ranges: vscode.Range[] = [];
    
    for (let i = 0; i < editor.document.lineCount; i++) {
        const line = editor.document.lineAt(i);
        if (line.text.trim()) {
            ranges.push(line.range);
        }
    }
    
    editor.setDecorations(blurDecoration, ranges);
}

export function deactivate() {
    if (currentTimeout) {
        clearTimeout(currentTimeout);
    }
}